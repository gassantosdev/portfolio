import { ExtrudeGeometry, Float32BufferAttribute, Shape, type Vector2 } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { brandMark } from "@/lib/brand";

export const DEPTH = 16;
const BEVEL = 4;
const MIN_GAP = 0.5;

const [minX, minY, width, height] = brandMark.viewBox.split(" ").map(Number);
export const viewBoxSize = { width, height };

function extrude(pathData: string) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${pathData}"/></svg>`);
  const shapes = paths.flatMap((path) => path.toShapes()).map(withoutCloseNeighbors);
  return new ExtrudeGeometry(shapes, {
    depth: DEPTH,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    // O chanfro cresce para dentro: o contorno fica igual ao do SVG.
    bevelOffset: -BEVEL,
    bevelSegments: 4,
  });
}

/**
 * Os arcos do SVG têm coordenadas arredondadas e deixam pontos quase repetidos
 * nas emendas, que viram pontas no chanfro.
 */
function withoutCloseNeighbors(shape: Shape) {
  const points = shape.getPoints(32).reduce<Vector2[]>((kept, point) => {
    if (!kept.length || point.distanceTo(kept[kept.length - 1]) > MIN_GAP) kept.push(point);
    return kept;
  }, []);
  if (points[0].distanceTo(points[points.length - 1]) <= MIN_GAP) points.pop();
  return new Shape(points);
}

/** O `u` de cada vértice é a posição dele no gradiente do SVG: 0 no começo, 1 no fim. */
function applyGradientUv(geometry: ExtrudeGeometry) {
  const { x1, y1, x2, y2 } = brandMark.gradient;
  const [dx, dy] = [x2 - x1, y2 - y1];
  const position = geometry.getAttribute("position");
  const uv = Array.from({ length: position.count }, (_, index) => {
    const along = (position.getX(index) - x1) * dx + (position.getY(index) - y1) * dy;
    return [along / (dx * dx + dy * dy), 0.5];
  });
  geometry.setAttribute("uv", new Float32BufferAttribute(uv.flat(), 2));
}

/** Leva das coordenadas do SVG (y para baixo) para a cena, centrada no viewBox. */
function center(geometry: ExtrudeGeometry) {
  geometry.translate(-(minX + width / 2), -(minY + height / 2), -DEPTH / 2);
  // Girar, em vez de espelhar, mantém as faces viradas para fora.
  geometry.rotateX(Math.PI);
  return geometry;
}

/** Os dois traços da marca com espessura e bordas chanfradas. */
export function createMarkGeometries() {
  const product = extrude(brandMark.product);
  const code = extrude(brandMark.code);
  applyGradientUv(code);
  return { product: center(product), code: center(code) };
}
