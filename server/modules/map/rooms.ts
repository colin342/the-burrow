import { MAP_PLAN } from './plan.ts';

export type MapRoom = {
  id: string;
  label: string;
  floor: 1 | 2;
  cx: number;
  cy: number;
};

// WarmNest (front of the house at the top of each floor). Ground floor ('Gelijkvloers'):
// G1 garage .. G7 side kitchen; upstairs ('Verdieping'): V1 bathroom .. V5 bedroom.
// The attic and the Cozy room are not a floor: only the hatch and the stair to them are drawn.
const ROOM_LABELS = [
  ['garage', 'Garage'], ['study', 'Extra Room'], ['entry', 'Entrance'],
  ['kitchen', 'Kitchen'], ['living', 'Living Room'],
  ['guest-bath', 'Toilet'], ['pantry', 'Side Kitchen'],
  ['bath', 'Bathroom'], ['spare-bedroom', 'Spare Bedroom'], ['dressing', 'Dressing / Hall'],
  ['hallway', 'Hall'], ['master', 'Bedroom'],
] as const;

export const ROOMS: readonly MapRoom[] = ROOM_LABELS.map(([id, label]) => {
  const geometry = MAP_PLAN.rooms[id as keyof typeof MAP_PLAN.rooms];
  if (!geometry) throw new Error(`No generated Map room: ${id}`);
  return { id, label, floor: geometry.floor,
    cx: geometry.center.x / MAP_PLAN.canvas.width * 100,
    cy: geometry.center.y / MAP_PLAN.canvas.height * 100 };
});

export const ROOM_BY_ID: ReadonlyMap<string, MapRoom> = new Map(
  ROOMS.map((room) => [room.id, room]),
);

export type MapArea = {
  id: string;
  label: string;
};

// Zones a spell can apply to that are bigger than one room but smaller than
// the whole house. Ids share a namespace with ROOMS ids and must not collide.
export const AREAS = [
  { id: 'downstairs', label: 'Downstairs' },
  { id: 'upstairs', label: 'Upstairs' },
  { id: 'outside', label: 'Outside' },
] as const satisfies readonly MapArea[];
