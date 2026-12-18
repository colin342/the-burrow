import type { CSSProperties } from 'react';
import { MAP_PLAN } from '../../../server/modules/map/plan.ts';

type Point = { x: number; y: number };
type PlanShape = {
  canvas: { width: number; height: number };
  rooms: Record<string, { polygon: readonly Point[]; floor?: number }>;
};
export type HouseBox = { x: number; y: number; w: number; h: number };

/**
 * The paper kept round the rooms' polygons, in canvas px: the walls are drawn centred on the
 * polygons' edges and the etched art (ink-f*.webp) reaches 8 px past them, so never less than
 * 9 px (about 15 cm at 62 px/m), else 0.8% of the house's longest side.
 */
const HOUSE_MARGIN_MIN = 9;

/**
 * The crop that shows the house, in source canvas pixels: every room polygon of `floor`, or of
 * both floors when no floor is given, with a little paper round it.
 */
export function houseBox(plan: PlanShape, floor?: number): HouseBox {
  const points = Object.values(plan.rooms)
    .filter((room) => floor === undefined || room.floor === floor)
    .flatMap((room) => room.polygon);
  if (points.length === 0) throw new Error(floor === undefined ? 'Map plan has no room polygons' : `Map plan has no room polygons on floor ${floor}`);
  const minX = Math.min(...points.map((point) => point.x));
  const maxX = Math.max(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  const maxY = Math.max(...points.map((point) => point.y));
  const margin = Math.max(HOUSE_MARGIN_MIN, Math.max(maxX - minX, maxY - minY) * .008);
  const x = Math.max(0, minX - margin);
  const y = Math.max(0, minY - margin);
  const right = Math.min(plan.canvas.width, maxX + margin);
  const bottom = Math.min(plan.canvas.height, maxY + margin);
  return { x, y, w: right - x, h: bottom - y };
}

/** Both floors in one box: kept for code that shows the two floors at one scale. */
export const MAP_HOUSE_BOX = houseBox(MAP_PLAN);

/**
 * Each floor's own crop (WarmNest: the ground floor is 7.3 x 14.85 m, upstairs only 7.3 x 8.1 m,
 * so the shared box left upstairs in the top half of its frame). Only the view's crop changes:
 * device and room positions stay percent of the 1067 canvas, the same spot of the drawing.
 */
export const MAP_FLOOR_BOXES: Readonly<Record<1 | 2, HouseBox>> = {
  1: houseBox(MAP_PLAN, 1),
  2: houseBox(MAP_PLAN, 2),
};

export function mapFloorBox(floor: number): HouseBox {
  return floor === 2 ? MAP_FLOOR_BOXES[2] : MAP_FLOOR_BOXES[1];
}

// Both floor paintings are 2048px wide; the house crop never upscales past them.
export function nativeCropWidth(box: HouseBox): number {
  return 2048 * box.w / MAP_PLAN.canvas.width;
}
export const MAP_NATIVE_CROP_WIDTH = nativeCropWidth(MAP_HOUSE_BOX);

/** 2026-09-30, picking "Fit the screen" for desktops: the widest floor
 * that fits the sheet, the painting's native crop, and the height left under
 * the masthead and switch. The desktop rule in app.css is this same min(). */
export function fitFloorWidth(sheetWidth: number, availableHeight: number, box: HouseBox = MAP_HOUSE_BOX): number {
  return Math.max(0, Math.min(sheetWidth, nativeCropWidth(box), availableHeight * box.w / box.h));
}

export function mapPointToHouse(point: Point, box: HouseBox): Point {
  return { x: (point.x - box.x) / box.w * 100, y: (point.y - box.y) / box.h * 100 };
}

/** The art and every positioned layer live in this same uncropped canvas. */
export function houseCanvasStyle(
  canvas: PlanShape['canvas'],
  box: HouseBox = MAP_HOUSE_BOX,
): CSSProperties {
  const origin = mapPointToHouse({ x: 0, y: 0 }, box);
  return {
    width: `${canvas.width / box.w * 100}%`,
    height: `${canvas.height / box.h * 100}%`,
    left: `${origin.x}%`,
    top: `${origin.y}%`,
  };
}

export const MAP_FLOOR_STORAGE_KEY = 'burrow.map.floor';
type FloorStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function readMapFloor(storage: FloorStorage): 1 | 2 {
  try {
    return storage.getItem(MAP_FLOOR_STORAGE_KEY) === '2' ? 2 : 1;
  } catch {
    return 1;
  }
}

export function writeMapFloor(storage: FloorStorage, floor: 1 | 2): void {
  try {
    storage.setItem(MAP_FLOOR_STORAGE_KEY, String(floor));
  } catch {
    // A private browser can deny storage; the current screen still switches.
  }
}

export function createMapUnfoldGate() {
  let claimed = false;
  let active = false;
  return {
    claim(reducedMotion: boolean): boolean {
      if (claimed) return false;
      claimed = true;
      active = !reducedMotion;
      return active;
    },
    finish(animationName: string, isOverlay: boolean): boolean {
      if (isOverlay && animationName === 'map-unfold-clear') active = false;
      return active;
    },
  };
}

export const mapUnfoldGate = createMapUnfoldGate();
