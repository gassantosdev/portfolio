import {
  DataTexture,
  Group,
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
import { animateMark } from "@/lib/brand3d/animate";
import { createMarkGeometries, DEPTH, viewBoxSize } from "@/lib/brand3d/geometry";
import { paintGradient } from "@/lib/brand3d/gradient";
import { subscribeToTheme } from "@/lib/theme";

const COMPACT_QUERY = "(width < 1024px)";
const MAX_PIXEL_RATIO = 2;
const COMPACT_PIXEL_RATIO = 1.5;
const FIELD_OF_VIEW = 20;
const GRADIENT_STEPS = 256;
/** Quanto o canvas é maior que o SVG: as mesmas sobras das classes em `HeroMark`. */
const BLEED = 1.12;

/** A face da frente cai sobre o viewBox do SVG, com sobra em volta para o giro não cortar a peça. */
function createCamera() {
  const halfTangent = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const distance = viewBoxSize.height / 2 / halfTangent;
  const fieldOfView = (Math.atan(halfTangent * BLEED) * 360) / Math.PI;
  const camera = new PerspectiveCamera(fieldOfView, viewBoxSize.width / viewBoxSize.height, 1, 2_000);
  camera.position.z = distance + DEPTH / 2;
  return camera;
}

function createGradientTexture() {
  const texture = new DataTexture(new Uint8Array(GRADIENT_STEPS * 4), GRADIENT_STEPS, 1);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  return texture;
}

/** Desenha e anima a peça no canvas, acompanha o tamanho e o tema, e devolve a função que libera tudo. */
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
  const piece = new Group().add(
    new Mesh(geometries.product, productMaterial),
    new Mesh(geometries.code, codeMaterial),
  );
  scene.add(piece);

  const camera = createCamera();
  const compact = window.matchMedia(COMPACT_QUERY);

  const applyTheme = () => {
    const styles = getComputedStyle(canvas);
    const token = (name: string) => styles.getPropertyValue(`--color-brand-${name}`).trim();
    productMaterial.color.setStyle(token("product"));
    paintGradient(gradient.image.data as Uint8Array, [token("code-start"), token("code-middle"), token("code-end")]);
    gradient.needsUpdate = true;
  };

  applyTheme();
  const animation = animateMark(canvas, {
    draw: ({ x, y }) => {
      piece.rotation.set(x, y, 0);
      renderer.render(scene, camera);
    },
    onChange,
  });

  const resize = () => {
    const maxRatio = compact.matches ? COMPACT_PIXEL_RATIO : MAX_PIXEL_RATIO;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    animation.redraw();
  };

  const sizeObserver = new ResizeObserver(resize);
  const unsubscribeFromTheme = subscribeToTheme(() => {
    applyTheme();
    animation.redraw();
  });
  resize();
  sizeObserver.observe(canvas);

  return () => {
    animation.stop();
    sizeObserver.disconnect();
    unsubscribeFromTheme();
    [geometries.product, geometries.code, productMaterial, codeMaterial, gradient, environment, pmrem].forEach(
      (resource) => resource.dispose(),
    );
    room.dispose();
    renderer.dispose();
    // Sem isto, o contexto gráfico só sai da memória quando o navegador decidir.
    renderer.forceContextLoss();
  };
}
