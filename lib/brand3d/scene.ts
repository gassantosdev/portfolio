import {
  DataTexture,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  LinearFilter,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createMarkGeometries, DEPTH, viewBoxSize } from "@/lib/brand3d/geometry";
import { paintGradient } from "@/lib/brand3d/gradient";
import { subscribeToTheme } from "@/lib/theme";

const COMPACT_QUERY = "(width < 1024px)";
const MAX_PIXEL_RATIO = 2;
const COMPACT_PIXEL_RATIO = 1.5;
const FIELD_OF_VIEW = 20;
const GRADIENT_STEPS = 256;

/** A face da frente enquadra exatamente o viewBox, para a peça cair sobre o SVG. */
function createCamera() {
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, viewBoxSize.width / viewBoxSize.height, 1, 2_000);
  camera.position.z = viewBoxSize.height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360) + DEPTH / 2;
  return camera;
}

function createGradientTexture() {
  const texture = new DataTexture(new Uint8Array(GRADIENT_STEPS * 4), GRADIENT_STEPS, 1);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  return texture;
}

/** Desenha a peça no canvas, acompanha o tamanho e o tema, e devolve a função que libera tudo. */
export function showMark(canvas: HTMLCanvasElement, onChange: (isShown: boolean) => void): () => void {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  const scene = new Scene();
  scene.environment = environment.texture;

  const metal = { metalness: 1, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 };
  const gradient = createGradientTexture();
  const productMaterial = new MeshPhysicalMaterial(metal);
  const codeMaterial = new MeshPhysicalMaterial({ ...metal, map: gradient });
  const geometries = createMarkGeometries();
  scene.add(new Mesh(geometries.product, productMaterial), new Mesh(geometries.code, codeMaterial));

  const camera = createCamera();
  const compact = window.matchMedia(COMPACT_QUERY);
  const draw = () => renderer.render(scene, camera);

  const applyTheme = () => {
    const styles = getComputedStyle(canvas);
    const token = (name: string) => styles.getPropertyValue(`--color-brand-${name}`).trim();
    productMaterial.color.setStyle(token("product"));
    paintGradient(gradient.image.data as Uint8Array, [token("code-start"), token("code-middle"), token("code-end")]);
    gradient.needsUpdate = true;
  };

  const resize = () => {
    const maxRatio = compact.matches ? COMPACT_PIXEL_RATIO : MAX_PIXEL_RATIO;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  };

  const sizeObserver = new ResizeObserver(resize);
  const unsubscribeFromTheme = subscribeToTheme(() => {
    applyTheme();
    draw();
  });
  const handleLost = () => onChange(false);

  applyTheme();
  resize();
  sizeObserver.observe(canvas);
  canvas.addEventListener("webglcontextlost", handleLost);
  onChange(true);

  return () => {
    sizeObserver.disconnect();
    unsubscribeFromTheme();
    canvas.removeEventListener("webglcontextlost", handleLost);
    [geometries.product, geometries.code, productMaterial, codeMaterial, gradient, environment, pmrem].forEach(
      (resource) => resource.dispose(),
    );
    room.dispose();
    renderer.dispose();
  };
}
