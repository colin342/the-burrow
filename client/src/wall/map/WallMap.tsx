/**
 * THE HOUSE's new Map, the view shell (wall run ISA F6; run ISA
 * burrow-wall-map, lane H). The approved 1920x1080 parchment
 * sheet under the wall's own bar: the left panel (the cartouche in the house's
 * own words, the spells, the key told by shape) and the two floors side by
 * side, each a <WallMapFloor> under its heading.
 *
 * This file draws; it holds no house state. THE HOUSE (WallHouse.tsx) keeps the
 * controller, sends every command, and hands in the card a mark opened and the
 * two problem lines. The ink's life (in, rest, out) is `useWallMapInk`.
 *
 * Layout (run ISA ISC-18, Alex 2026-11-23: "I want the map bigger and the side
 * panel needs to be collabsable"): THE HOUSE's bar is one slim row, so the sheet
 * is 1888x998, panels 560 | 664 | 664, each floor drawn in a box of that floor's
 * own aspect (mapFloorBox), as large as its panel allows: at most 922 px tall
 * (820 before) and the panel's width less a margin, 70 px under the panel's
 * top where the floor's heading sits (WALL_MAP_FLOOR_BOXES). The side panel folds away to a 72 px strip
 * at the sheet's left edge, and then one floor at a time fills the rest, turned
 * sideways, with a Ground Floor / Upstairs switch (ISC-19, WALL_MAP_SIDE_BOX);
 * unfolded, both floors are back upright exactly as before.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { MapDevice, MapPanelBlock, MapSpell, MapSpellVerb } from '../../api.ts';
import { mapSpellVerb } from '../../screens/Map.tsx';
import { mapFloorBox, type HouseBox } from '../../screens/map-house.ts';
import { WALL_MAP_DRAW_MS, WALL_MAP_WIPE_MS, WALL_MAP_WORDS, wallMapTitle, type WallMapInk } from './contract.ts';
import { WallMapFloor } from './WallMapFloor.tsx';
import { DogsGlyph } from './glyphs.tsx';
import { layoutFloor } from './marks.ts';
import './wall-map.css';

/**
 * The sheet, in stage px: THE HOUSE's body under its slim bar (wall-map.css: a 6 + 64 px bar, then
 * 6 px above, 16 a side and 6 below), so 1080 - 70 - 12 tall and 1920 - 32 wide.
 */
export const WALL_MAP_SHEET = { width: 1888, height: 998 } as const;
const LEFT_W = 560;
const FLOOR_W = (WALL_MAP_SHEET.width - LEFT_W) / 2;
const FLOOR_TOP = 70;
/** The paper kept under each floor's box. */
const FLOOR_FOOT = 6;
const FLOOR_H = WALL_MAP_SHEET.height - FLOOR_TOP - FLOOR_FOOT;
/** The paper kept each side of a floor inside its panel (the panels' crease and the next floor). */
const FLOOR_SIDE = 16;
type FloorBox = { left: number; width: number; height: number };
/**
 * A floor's box in its panel: its own crop's aspect (mapFloorBox), as large as the panel's height
 * and width (less FLOOR_SIDE a side) allow, centred across the panel and hung from FLOOR_TOP, so
 * both floors' fronts start on one line. WarmNest's long ground floor binds on the height, the
 * near-square upstairs on the width.
 */
function uprightBox(box: HouseBox): FloorBox {
  const roomW = FLOOR_W - 2 * FLOOR_SIDE;
  const s = Math.min(roomW / box.w, FLOOR_H / box.h);
  // whole pixels, rounded up (inside the room) so the side that does not bind never binds instead
  const width = Math.min(roomW, Math.ceil(box.w * s));
  return { left: Math.round((FLOOR_W - width) / 2), width, height: Math.min(FLOOR_H, Math.ceil(box.h * s)) };
}
export const WALL_MAP_FLOOR_BOXES: Readonly<Record<1 | 2, FloorBox>> = { 1: uprightBox(mapFloorBox(1)), 2: uprightBox(mapFloorBox(2)) };
/** The ground floor's box (the taller of the two). */
export const WALL_MAP_FLOOR_BOX = WALL_MAP_FLOOR_BOXES[1];

/** The folded side panel's strip at the sheet's left edge: a finger's width and some (wall-map.css .wall-map-tab). */
export const WALL_MAP_FOLD_STRIP = 72;
/** How long the fold moves: the design's slow motion token (--motion-slow). Nothing takes a finger meanwhile. */
export const WALL_MAP_FOLD_MS = 240;

/**
 * Folded, one floor fills the frame (run ISA ISC-19; Alex, 2026-11-23: "What the point of folding the spells
 * away was, to expand the map and make it bigger and fill up the entire frame"; his pick "One floor fills the
 * frame"). Right of the strip the sheet holds a column (the floor's name and candles, the Ground Floor /
 * Upstairs switch, Draw it again, the house's problem lines) and then the one floor, its plan turned a
 * quarter turn so the house's long side runs across. The floor takes all the sheet's height but its margins
 * and as much width as that height gives; when that would squeeze the column under WALL_MAP_SIDE_COLUMN_MIN,
 * the width binds instead.
 */
const SIDE_MARGIN = 8;
/** The gap between the strip, the column and the floor. */
const SIDE_GUTTER = 12;
export const WALL_MAP_SIDE_COLUMN_MIN = 380;
const SIDE_ROOM = {
  left: WALL_MAP_FOLD_STRIP + SIDE_GUTTER + WALL_MAP_SIDE_COLUMN_MIN + SIDE_GUTTER,
  width: WALL_MAP_SHEET.width - SIDE_MARGIN - (WALL_MAP_FOLD_STRIP + SIDE_GUTTER + WALL_MAP_SIDE_COLUMN_MIN + SIDE_GUTTER),
  height: WALL_MAP_SHEET.height - 2 * SIDE_MARGIN,
};
type SideBox = { left: number; top: number; width: number; height: number; bound: 'height' | 'width' };
/**
 * A sideways floor's box on the sheet, and which side of the room bound it: the turned crop
 * (mapFloorBox) is box.h wide and box.w tall. It fills the room on the side that binds and is
 * centred in it on the other, so a floor narrower than the room sits mid-way, the column unmoved.
 */
function sideBox(box: HouseBox): SideBox {
  const s = Math.min(SIDE_ROOM.width / box.h, SIDE_ROOM.height / box.w);
  // whole pixels, rounded up (inside the room) so the side that does not bind never binds instead
  const width = Math.min(SIDE_ROOM.width, Math.ceil(box.h * s));
  const height = Math.min(SIDE_ROOM.height, Math.ceil(box.w * s));
  return {
    left: SIDE_ROOM.left + Math.ceil((SIDE_ROOM.width - width) / 2),
    top: SIDE_MARGIN + Math.floor((SIDE_ROOM.height - height) / 2),
    width,
    height,
    bound: SIDE_ROOM.height / box.w <= SIDE_ROOM.width / box.h ? 'height' : 'width',
  };
}
export const WALL_MAP_SIDE_BOXES: Readonly<Record<1 | 2, SideBox>> = { 1: sideBox(mapFloorBox(1)), 2: sideBox(mapFloorBox(2)) };
/** The ground floor's sideways box. */
export const WALL_MAP_SIDE_BOX = WALL_MAP_SIDE_BOXES[1];
/** The column beside the floors, from the strip's gutter to the room the floors share; the same for both. */
export const WALL_MAP_SIDE_COLUMN = {
  left: WALL_MAP_FOLD_STRIP + SIDE_GUTTER,
  width: SIDE_ROOM.left - SIDE_GUTTER - (WALL_MAP_FOLD_STRIP + SIDE_GUTTER),
} as const;

/** How long the house's reason for a refusal stays on the wall (ISC-10). */
export const WALL_MAP_REFUSAL_MS = 6_000;

/** How long a cast the house accepted is shown: the spell's name in a banner, a glow ring and rising stars. */
export const WALL_MAP_CAST_MS = 2_500;
/** A cast on screen; `n` changes with every accepted cast, so a second cast starts the moment over. */
export type WallMapCast = { name: string; n: number };

export type { WallMapAnchor } from './contract.ts';
import type { WallMapAnchor } from './contract.ts';
/** Where an open card sits: beside its mark when the floor said where, else over the mark's floor. */
export type WallMapCardPlace = { floor: 1 | 2; anchor?: WallMapAnchor };

type DrawLife = { ink: WallMapInk; round: number; replay: () => void; leave: () => void };

/**
 * The ink's life on THE HOUSE: 'in' for WALL_MAP_DRAW_MS from the moment it
 * opens, then 'rest'. `leave` (Home, Escape) sets 'out' once, ignores a second
 * call, and calls `onHome` after WALL_MAP_WIPE_MS. `replay` ("Draw it again")
 * draws in again from nothing; `round` changes so the drawn layers start over.
 * A view closed some other way (the idle return, Zone Mode) clears its timer
 * and calls nothing.
 */
export function useWallMapInk(onHome: () => void): DrawLife {
  const [ink, setInk] = useState<WallMapInk>('in');
  const [round, setRound] = useState(0);
  const timer = useRef<number | null>(null);
  const leaving = useRef(false);
  const home = useRef(onHome);
  home.current = onHome;
  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  const draw = useCallback(() => {
    clear();
    setInk('in');
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setInk('rest');
    }, WALL_MAP_DRAW_MS);
  }, []);
  useEffect(() => {
    if (!leaving.current) draw();
    return clear;
  }, [draw]);
  const replay = useCallback(() => {
    if (leaving.current) return;
    setRound((n) => n + 1);
    draw();
  }, [draw]);
  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    clear();
    setInk('out');
    timer.current = window.setTimeout(() => {
      timer.current = null;
      home.current();
    }, WALL_MAP_WIPE_MS);
  }, []);
  return { ink, round, replay, leave };
}

type Delay = CSSProperties & { '--d'?: string };
const at = (seconds: number): Delay => ({ '--d': `${seconds.toFixed(3)}s` });

/** Words written in one letter at a time, `step` seconds apart from `start` (the mockup's writeInto). */
function Written({ text, start, step }: { text: string; start: number; step: number }) {
  let i = 0;
  const words = text.split(' ');
  return (
    <>
      {words.map((word, w) => {
        if (w) i += 1;
        return (
          <span key={w}>
            {w ? ' ' : null}
            <span className="wall-map-wd">
              {[...word].map((letter, c) => <span key={c} className="wall-map-ch" style={at(start + (i++) * step)}>{letter}</span>)}
            </span>
          </span>
        );
      })}
    </>
  );
}

const STAR = 'M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6l-6.2 4.1 2-7.2L2 8.9l7.4-.3z';
const PRINT = 'M4.5 0.8c1.8 0 3 1.7 3 3.9 0 1.7-.9 2.8-1.6 3.4-.5.5-.9 1-.9 1.9h-1c0-.9-.4-1.4-.9-1.9C2.4 7.5 1.5 6.4 1.5 4.7c0-2.2 1.2-3.9 3-3.9zM3.4 11.2h2.2c.5 0 .9.4.9 1s-.6 2-2 2-2-1.4-2-2 .4-1 .9-1z';

/** The key's candle in each of its three states, told by shape: a flame and rays, a snuffed wick, a dashed outline. */
function KeyCandle({ state }: { state: 'on' | 'off' | 'na' }) {
  return (
    <svg className={`wall-map-key-candle is-${state}`} viewBox="-6 -24 58 82" width="38" height="46" aria-hidden="true">
      {state === 'on' ? <><circle className="halo" cx="23" cy="2" r="24" /><path className="line" d="M23 -18v-5M8 -8l-5-4M38 -8l5-4" /></> : null}
      <ellipse className="dish" cx="23" cy="50" rx="19" ry="5.5" />
      <rect className="stick" x="14" y="16" width="18" height="34" rx="2.5" />
      <path className="line" d="M23 16v-6" />
      {state === 'on' ? <path className="flame" d="M23 -13C27 -6 32 -1 32 5a9 9 0 0 1-18 0C14 -1 19 -6 23 -13z" /> : null}
      {state === 'off' ? <path className="line" d="M17 8l12 -6" /> : null}
    </svg>
  );
}

/** The key's rows; `dogs` marks the one row shown only while the house keeps dogs on its map. */
const KEY: { glyph: ReactNode; words: string; dogs?: true }[] = [
  { glyph: <KeyCandle state="on" />, words: 'a candle burns' },
  { glyph: <KeyCandle state="off" />, words: 'a candle sleeps' },
  { glyph: <KeyCandle state="na" />, words: 'out of reach' },
  {
    glyph: (
      <span className="wall-map-key-prints" aria-hidden="true">
        <svg viewBox="0 0 9 15" width="13" height="22" style={{ left: 4, top: 4, transform: 'rotate(-10deg)' }}><path d={PRINT} /></svg>
        <svg viewBox="0 0 9 15" width="13" height="22" style={{ left: 20, top: 16, transform: 'rotate(10deg)' }}><path d={PRINT} /></svg>
      </span>
    ),
    words: 'someone is about',
  },
  {
    glyph: (
      <svg className="wall-map-key-eye" viewBox="0 0 50 34" width="38" height="26" aria-hidden="true">
        <path className="lid" d="M2 17Q25 -3 48 17Q25 37 2 17Z" /><circle className="iris" cx="25" cy="17" r="7" />
      </svg>
    ),
    words: 'something watches',
  },
  {
    glyph: (
      <svg className="wall-map-key-gramo" viewBox="0 0 54 54" width="40" height="40" aria-hidden="true">
        <rect x="8" y="34" width="26" height="14" rx="2" /><circle cx="15" cy="41" r="2" /><path d="M24 34V22q0-8 8-10" />
        <path className="bell" d="M30 12q10-12 20-6q4 10-8 16q-6 3-12-10z" />
      </svg>
    ),
    words: 'music plays',
  },
  {
    glyph: (
      // The key draws the same Biscuit and Pip the floors draw (ISC-21), at the key's size.
      <span className="wall-map-key-dogs"><DogsGlyph awake /></span>
    ),
    words: 'the dogs',
    dogs: true,
  },
];

/** Spells on one page of the rail: three fit beside the key; past three, two and a page turn. */
export function wallMapSpellPages(count: number): number {
  return count <= 3 ? 1 : Math.ceil(count / 2);
}

function Spells({ spells, busy, leaving, onCast }: { spells: readonly MapSpell[]; busy: string | null; leaving: boolean; onCast: (spell: MapSpell, verb: MapSpellVerb) => void }) {
  const castable = spells.flatMap((spell) => {
    const verb = mapSpellVerb(spell.entity_id);
    return verb ? [{ spell, verb }] : [];
  });
  const pages = wallMapSpellPages(castable.length);
  const per = pages === 1 ? 3 : 2;
  const [page, setPage] = useState(0);
  const shown = Math.min(page, pages - 1);
  const list = castable.slice(shown * per, shown * per + per);
  return (
    <section className="wall-map-sec wall-map-spells" aria-label="Spells">
      <h3 className="wall-map-late" style={at(1.45)}><span>SPELLS</span><em>tap to cast</em></h3>
      {castable.length === 0 ? <p className="wall-map-none wall-map-late" style={at(1.6)}>No spells are on the wall today.</p> : null}
      {list.map(({ spell, verb }, i) => {
        const casting = busy === spell.entity_id;
        return (
          <button
            key={spell.id}
            type="button"
            className={`wall-map-spell wall-map-late${casting ? ' is-casting' : ''}`}
            style={at(1.55 + i * .1)}
            aria-label={`Cast ${spell.display_name}`}
            aria-busy={casting}
            // once the ink wipes nothing casts (review, 2026-11-23); the shell refuses a late tap too
            disabled={busy !== null || leaving}
            data-wall-map-spell={spell.entity_id}
            onClick={() => onCast(spell, verb)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
            <span>{spell.display_name}</span>
            <i>{casting ? 'casting…' : 'cast'}</i>
          </button>
        );
      })}
      {pages > 1 ? (
        <button type="button" className="wall-map-spell-page wall-map-late" style={at(1.75)} onClick={() => setPage((shown + 1) % pages)}>
          Spells {shown + 1} of {pages} · turn the page
        </button>
      ) : null}
    </section>
  );
}

/** Lit candles on a floor, for its heading. */
export function wallMapLit(state: MapPanelBlock, floor: 1 | 2): number {
  return state.devices.filter((device) => device.floor === floor && device.kind === 'light' && device.state === 'on').length;
}

export type WallMapProps = {
  state: MapPanelBlock;
  busy: ReadonlySet<string>;
  ink: WallMapInk;
  /** Changes on "Draw it again", so every drawn layer starts over. */
  round: number;
  onReplay: () => void;
  spellBusy: string | null;
  onCast: (spell: MapSpell, verb: MapSpellVerb) => void;
  /** A lamp's own candle (ISC-16): it opens nothing, the shell sends the state it names. */
  onLamp: (device: MapDevice) => void;
  onSwitch: (device: MapDevice) => void;
  onCamera: (device: MapDevice, anchor?: WallMapAnchor) => void;
  onMedia: (device: MapDevice, anchor?: WallMapAnchor) => void;
  /** The one open card (the music, a camera's still), and where it sits. */
  card: ReactNode;
  cardPlace: WallMapCardPlace | null;
  /** Called when folding, unfolding, or switching floors closes any open card. */
  onCloseCard?: () => void;
  /** The house is not answering reads: one fixed line, until a read answers. */
  lostLine: string;
  /** The house refused a command: its reason, held WALL_MAP_REFUSAL_MS on its own clock. */
  refusalLine: string;
  /** A spell the house just accepted, shown WALL_MAP_CAST_MS; never a refused one. */
  cast?: WallMapCast | null;
  /** The house's name (branding.houseName): the cartouche reads "Map of the <name>". */
  houseName?: string | null;
};

/**
 * The cartouche's title on one line: a longer house name, or a wider fallback face than the wall's
 * P052, steps the title's size down until it fits its frame (never under 30 px).
 */
function useTitleFit(title: string, again: unknown) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const h = ref.current;
    if (!h) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      h.style.fontSize = '';
      const over = h.scrollWidth / Math.max(1, h.clientWidth);
      if (over > 1) h.style.fontSize = `${Math.max(30, Math.floor(parseFloat(getComputedStyle(h).fontSize) / over))}px`;
    };
    fit();
    void document.fonts?.ready.then(fit);
    return () => { live = false; };
  }, [title, again]);
  return ref;
}

/**
 * The cast moment (the mockup's castSpell): the spell's name written in a banner over the two floor
 * headings, inside the 70 px strip above the floors where no mark can sit (a mark's button starts at
 * 70 px), with a glow ring behind it and stars rising out of it. It takes no input and is laid over
 * the sheet, so it moves nothing and covers no control.
 */
function CastMoment({ cast }: { cast: WallMapCast }) {
  return (
    <div className="wall-map-cast" role="status" data-wall-map-cast="">
      <span className="wall-map-cast-ring" aria-hidden="true" />
      <b>{cast.name}</b>
      <span className="wall-map-cast-stars" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <svg key={i} className="wall-map-cast-star" viewBox="0 0 24 24" style={{ '--i': i } as CSSProperties}><path d={STAR} /></svg>
        ))}
      </span>
    </div>
  );
}

const CARD_W = 520;
/** The card's top-left on the sheet; with the side panel folded it rides with the floors. */
export function wallMapCardAt(place: WallMapCardPlace, folded = false): { left: number; top: number } {
  // Folded, the one floor shown is the sideways one (ISC-19): its anchors are in that floor's box.
  if (folded) {
    const box = WALL_MAP_SIDE_BOXES[place.floor];
    if (!place.anchor) return { left: box.left + (box.width - CARD_W) / 2, top: 230 };
    const x = box.left + place.anchor.x;
    const y = box.top + place.anchor.y;
    const right = x + 56;
    const left = right + CARD_W <= WALL_MAP_SHEET.width - 8 ? right : x - 56 - CARD_W;
    return { left: Math.max(8, left), top: Math.min(Math.max(16, y - 110), 420) };
  }
  const panel = LEFT_W + (place.floor === 1 ? 0 : FLOOR_W);
  if (!place.anchor) return { left: panel + (FLOOR_W - CARD_W) / 2, top: 230 };
  const x = panel + WALL_MAP_FLOOR_BOXES[place.floor].left + place.anchor.x;
  const y = FLOOR_TOP + place.anchor.y;
  const right = x + 56;
  const left = right + CARD_W <= WALL_MAP_SHEET.width - 8 ? right : x - 56 - CARD_W;
  return { left: Math.max(8, left), top: Math.min(Math.max(16, y - 110), 420) };
}

/** The sheet's scale inside THE HOUSE's body: 1 on the wall; smaller only when the body is (never larger). */
export function wallMapFit(width: number, height: number): number {
  if (!(width > 0) || !(height > 0)) return 1;
  return Math.min(1, width / WALL_MAP_SHEET.width, height / WALL_MAP_SHEET.height);
}

/**
 * The side panel's fold (ISC-18): per visit, never stored. A tap folds or opens it; for WALL_MAP_FOLD_MS
 * it moves and a second tap does nothing, so nothing slides back under a finger. `reopened` says the panel
 * came back by a tap, so its words are simply there rather than written in again; Draw it again clears it.
 */
function useWallMapFold() {
  const [folded, setFolded] = useState(false);
  const [moving, setMoving] = useState(false);
  const [reopened, setReopened] = useState(false);
  const timer = useRef<number | null>(null);
  const movingNow = useRef(false);
  const foldedNow = useRef(false);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const toggle = useCallback(() => {
    if (movingNow.current) return false;
    movingNow.current = true;
    foldedNow.current = !foldedNow.current;
    if (!foldedNow.current) setReopened(true);
    setFolded(foldedNow.current);
    setMoving(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      movingNow.current = false;
      setMoving(false);
    }, WALL_MAP_FOLD_MS);
    return true;
  }, []);
  const redraw = useCallback(() => setReopened(false), []);
  return { folded, moving, reopened, toggle, redraw };
}

const LEAF_ID = 'wall-map-leaf';

const floorName = (floor: 1 | 2) => (floor === 1 ? WALL_MAP_WORDS.floor1 : WALL_MAP_WORDS.floor2);

/**
 * The folded Map's two-way switch (ISC-19): one 88 px button per floor, told by its word; the one shown
 * is pressed (aria-pressed), with a heavier frame and a filled diamond against the other's hollow one,
 * so the state is a shape, never a colour alone. Its place never changes, whichever floor is shown.
 */
function FloorSwitch({ shown, onPick }: { shown: 1 | 2; onPick: (floor: 1 | 2) => void }) {
  return (
    <div className="wall-map-switch" role="group" aria-label="Which floor the map shows">
      {([1, 2] as const).map((floor) => {
        const on = shown === floor;
        return (
          <button
            key={floor}
            type="button"
            className={`wall-map-switch-btn${on ? ' is-shown' : ''}`}
            aria-pressed={on}
            data-wall-map-floor-pick={floor}
            onClick={() => { if (!on) onPick(floor); }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className={on ? 'is-filled' : 'is-hollow'} d="M12 2.5L21.5 12 12 21.5 2.5 12z" />
            </svg>
            <span>{floorName(floor)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The chevron the fold's two buttons wear: pointing left to fold away, right to open. */
function Chevron({ to }: { to: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={to === 'left' ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'} />
    </svg>
  );
}

export function WallMap(props: WallMapProps) {
  const { state, busy, ink, round, onReplay, spellBusy, onCast, card, cardPlace, lostLine, refusalLine } = props;
  const title = wallMapTitle(props.houseName);
  const fit = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const fold = useWallMapFold();
  // Which floor the folded Map shows (ISC-19): per visit, never stored, kept through Draw it again and an unfold.
  const [shownFloor, setShownFloor] = useState<1 | 2>(1);
  // The panel stays drawn while it folds away, so it is seen to go; folded and still, it is gone.
  const panelShown = !fold.folded || fold.moving;
  // the panel (and so the title) is drawn again after a fold or Draw it again: fit it again then
  const titleRef = useTitleFit(title, `${round}|${panelShown}`);
  // Once the ink rests, lay out the folded floors ahead of a fold, one floor per pause: the first fold
  // after the wall loaded spent 0.4 s finding footprints on the Pi (2026-11-23, run ISA ISC-22).
  // Their trails stay in marks.ts's cache; the candles keep flickering on the compositor meanwhile.
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (ink !== 'rest' || fold.folded) return;
    const timers = ([1, 2] as const).map((floor, i) => window.setTimeout(() => {
      layoutFloor(latest.current, floor, WALL_MAP_SIDE_BOXES[floor].width, WALL_MAP_SIDE_BOXES[floor].height, 'sideways');
    }, 400 + i * 300));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [ink, fold.folded]);
  useLayoutEffect(() => {
    const box = fit.current?.parentElement;
    if (!box) return;
    // Layout sizes, not the screen's: the wall's shell already scales the stage to the screen.
    const measure = () => setScale(wallMapFit(box.clientWidth, box.clientHeight));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const cardAt = cardPlace ? wallMapCardAt(cardPlace, fold.folded) : null;
  const cardShown = Boolean(card && cardAt && (!fold.folded || cardPlace?.floor === shownFloor));
  const toggleFold = () => {
    if (fold.toggle()) props.onCloseCard?.();
  };
  const pickFloor = (floor: 1 | 2) => {
    props.onCloseCard?.();
    setShownFloor(floor);
  };
  const leafClass = `wall-map-leaf${fold.folded ? ' is-folded' : ''}${fold.moving ? ' is-moving' : ''}${fold.reopened ? ' is-reopened' : ''}`;
  return (
    <div className="wall-map-fit" ref={fit} style={scale === 1 ? undefined : { transform: `scale(${scale})` }}>
      <div
        key={round}
        className="wall-map"
        data-ink={ink}
        data-wall-map-ink={ink}
        data-wall-map-panel={fold.folded ? 'folded' : 'open'}
        data-wall-map-panel-moving={fold.moving ? '' : undefined}
        role="region"
        aria-label={`${WALL_MAP_WORDS.cartoucheTop} ${title}`}
      >
        <div id={LEAF_ID} className={leafClass}>
        {panelShown ? (
        <section className="wall-map-panel wall-map-left" inert={fold.folded || undefined}>
          <div className="wall-map-cart">
            <svg className="wall-map-frame" viewBox="0 0 492 246" preserveAspectRatio="none" aria-hidden="true">
              <path className="wall-map-inkd" pathLength={1} style={at(.55)} strokeWidth="2.2" d="M18 8 H474 Q484 8 484 18 V228 Q484 238 474 238 H18 Q8 238 8 228 V18 Q8 8 18 8 Z" />
              <path className="wall-map-inkd" pathLength={1} style={at(.7)} strokeWidth="1.2" d="M26 16 H466 V230 H26 Z" />
              <path className="wall-map-inkd" pathLength={1} style={at(.9)} strokeWidth="1.6" d="M150 116 Q200 104 246 116 Q292 128 342 116" />
            </svg>
            <p className="wall-map-l1"><Written text={WALL_MAP_WORDS.cartoucheTop} start={.7} step={.012} /></p>
            <h2 className="wall-map-l2" ref={titleRef}><Written text={title} start={.95} step={.04} /></h2>
            <p className="wall-map-l3"><Written text={WALL_MAP_WORDS.cartoucheSub} start={1.4} step={.014} /></p>
            <button type="button" className="wall-map-replay wall-map-late" style={at(1.75)} onClick={() => { fold.redraw(); onReplay(); }} data-wall-map-replay="">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" /></svg>
              Draw it again
            </button>
          </div>
          <Spells spells={state.spells} busy={spellBusy} leaving={ink === 'out'} onCast={onCast} />
          <section className="wall-map-sec wall-map-key" aria-label="The key">
            <h3 className="wall-map-late" style={at(1.65)}><span>THE KEY</span><em>told by shape, not colour</em></h3>
            <div className="wall-map-rows wall-map-late" style={at(1.75)}>
              {KEY.filter((row) => !row.dogs || state.dogs).map((row) => (
                <div key={row.words} className="wall-map-row">
                  <span className="wall-map-g">{row.glyph}</span>
                  <span>{row.words}</span>
                </div>
              ))}
            </div>
          </section>
          {/* Folding, the strip takes over at once: this button goes as the wipe starts, so there is one fold control. */}
          {fold.folded ? null : (
            <button
              type="button"
              className="wall-map-fold wall-map-late"
              style={at(1.8)}
              aria-expanded={true}
              aria-controls={LEAF_ID}
              data-wall-map-fold="fold"
              onClick={toggleFold}
            >
              <Chevron to="left" />
              Fold the spells away
            </button>
          )}
        </section>
        ) : null}
        </div>
        {fold.folded ? (
          <button
            type="button"
            className="wall-map-tab"
            aria-expanded={false}
            aria-controls={LEAF_ID}
            aria-label="Spells: open the side panel"
            data-wall-map-fold="open"
            onClick={toggleFold}
          >
            <Chevron to="right" />
            <span>Spells</span>
            <Chevron to="right" />
          </button>
        ) : null}
        {/* The two problem lines' fixed place: over the foot of the key, or beside the strip when the panel is
            folded, so a line coming or going moves nothing and the house's reason is on screen either way. */}
        <div className="wall-map-lines">
          {lostLine ? <p className="wall-map-line wall-map-lost" role="status">{lostLine}</p> : null}
          {refusalLine ? <p className="wall-map-line wall-map-refusal" role="alert" data-wall-map-refusal="">{refusalLine}</p> : null}
        </div>
        <div className="wall-map-floors">
        {fold.folded ? (() => {
          // ISC-19: one floor, sideways, filling the frame right of the strip
          const lit = wallMapLit(state, shownFloor);
          const sideLeft = WALL_MAP_FOLD_STRIP;
          const sideBox = WALL_MAP_SIDE_BOXES[shownFloor];
          return (
            <section className="wall-map-panel wall-map-side" data-wall-map-side={shownFloor} aria-label={floorName(shownFloor)}
              style={{ left: sideLeft, width: WALL_MAP_SHEET.width - sideLeft, backgroundPosition: `-${sideLeft}px 0` }}>
              <div className="wall-map-side-col" style={{ left: WALL_MAP_SIDE_COLUMN.left - sideLeft, width: WALL_MAP_SIDE_COLUMN.width }}>
                {/* the count sits on its own line under the name, so it carries no separator; the heading's name says both */}
                <h3 key={shownFloor} className="wall-map-side-head" data-wall-map-floor-head={shownFloor}
                  aria-label={`${floorName(shownFloor)} · ${lit} ${lit === 1 ? 'candle' : 'candles'} lit`}>
                  <span><Written text={floorName(shownFloor)} start={.05} step={.02} /></span>
                  <em>{lit} {lit === 1 ? 'candle' : 'candles'} lit</em>
                </h3>
                <FloorSwitch shown={shownFloor} onPick={pickFloor} />
                <button type="button" className="wall-map-side-replay" data-wall-map-side-replay="" onClick={() => { fold.redraw(); onReplay(); }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" /></svg>
                  Draw it again
                </button>
              </div>
              <div key={shownFloor} className="wall-map-floor-box wall-map-side-floor"
                style={{ left: sideBox.left - sideLeft, top: sideBox.top, width: sideBox.width, height: sideBox.height }}>
                <WallMapFloor
                  floor={shownFloor}
                  orientation="sideways"
                  state={state}
                  busy={busy}
                  ink={ink}
                  width={sideBox.width}
                  height={sideBox.height}
                  onLamp={props.onLamp}
                  onSwitch={props.onSwitch}
                  onCamera={props.onCamera}
                  onMedia={props.onMedia}
                />
              </div>
            </section>
          );
        })() : ([1, 2] as const).map((floor) => {
          const lit = wallMapLit(state, floor);
          const box = WALL_MAP_FLOOR_BOXES[floor];
          return (
            <section key={floor} className={`wall-map-panel wall-map-floor-panel wall-map-floor-${floor}`} aria-label={floor === 1 ? WALL_MAP_WORDS.floor1 : WALL_MAP_WORDS.floor2}>
              <div className="wall-map-crease" aria-hidden="true" />
              <h3 className="wall-map-fhead" data-wall-map-floor-head={floor}>
                <span><Written text={floor === 1 ? WALL_MAP_WORDS.floor1 : WALL_MAP_WORDS.floor2} start={.9} step={.03} /></span>
                <em className="wall-map-late" style={at(1.75)}> · {lit} {lit === 1 ? 'candle' : 'candles'} lit</em>
              </h3>
              <div className="wall-map-floor-box" style={{ left: box.left, top: FLOOR_TOP, width: box.width, height: box.height }}>
                <WallMapFloor
                  floor={floor}
                  state={state}
                  busy={busy}
                  ink={ink}
                  width={box.width}
                  height={box.height}
                  onLamp={props.onLamp}
                  onSwitch={props.onSwitch}
                  onCamera={props.onCamera}
                  onMedia={props.onMedia}
                />
              </div>
            </section>
          );
        })}
        </div>
        {props.cast ? <CastMoment key={props.cast.n} cast={props.cast} /> : null}
        {cardShown && cardAt ? <div className="wall-map-card-place" style={{ left: cardAt.left, top: cardAt.top, width: CARD_W }}>{card}</div> : null}
      </div>
    </div>
  );
}
