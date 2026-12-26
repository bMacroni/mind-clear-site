"use client";

import { useEffect, type RefObject } from "react";
import { deepestSoFar, distanceAtDepth, pathData, Route, STEP, traceArm, type Point, type Trace } from "../../lib/arm-path";
import { INK, ORANGE, TEAL } from "./Mango";

// Draws the arm and moves the hand. This runs outside React on purpose: it
// touches a few hundred SVG paths per frame while the reader scrolls, and
// nothing here needs a re-render. React owns the markup and the button state;
// this hook only sets attributes on elements tagged with data-arm.
//
// The arm is built from many short pieces, each an ink stroke with an orange
// stroke on top. That is what makes it pass over and under itself in the knot.

/** Samples per drawn piece. */
const PIECE = 4;
const PHONE = 761;
const SVG_NS = "http://www.w3.org/2000/svg";

type Options = {
  world: RefObject<HTMLDivElement>;
  /** Stops all motion: the arm jumps to where it belongs. */
  still: boolean;
  /** The knot in the "stuck" section has been untied. */
  untied: boolean;
  /** Goes up by one per high five. */
  fives: number;
};

type Rig = { setStill(v: boolean): void; setUntied(v: boolean): void; highFive(): void; destroy(): void };

function createRig(world: HTMLDivElement): Rig {
  const part = <T extends Element>(name: string) => world.querySelector<T>(`[data-arm="${name}"]`)!;
  const byId = (id: string) => world.querySelector<HTMLElement>(`#${id}`)!;
  const slot = (id: string) => world.querySelector<HTMLElement>(`#${id} [data-arm="slot"]`)!;
  const shadow = part<SVGGElement>("shadow");
  const limb = part<SVGGElement>("limb");
  const mango = part<SVGGElement>("mango");
  const holdArm = part<SVGGElement>("hold");
  const eyes = part<SVGGElement>("eyes");
  const hand = part<SVGGElement>("hand");
  const dragged = part<HTMLElement>("dragged");
  const draggedNote = part<HTMLElement>("dragged-note");
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-arm-nav] a"));

  let width = 0;
  let height = 0;
  let thickness = 58;
  let trace: Trace = { points: [], marks: {}, length: 0 };
  let deepest: number[] = [];
  let head = { x: 0, y: 0, scale: 1 };
  let sections: Record<string, { top: number; bottom: number }> = {};
  let calendar = { x: 0, day: 0 };
  let shadowPieces: SVGPathElement[] = [];
  let limbPieces: SVGGElement[] = [];
  let shown = -1;
  let reach = 0;
  let still = true;
  let slack = 0; // 0 = tied in a knot, 1 = hanging loose
  let knotFrame = 0;
  let bounce = 0;
  let frame = 0;

  const isPhone = () => width < PHONE;

  function box(el: Element) {
    const r = el.getBoundingClientRect();
    const w = world.getBoundingClientRect();
    return { x: r.left - w.left, y: r.top - w.top, w: r.width, h: r.height };
  }

  /** Waypoints come from the real layout, so the arm fits any screen. */
  function plan(): Route {
    const phone = isPhone();
    const route = new Route();
    const hero = box(byId("hero"));
    const dump = box(byId("dump"));
    const chips = box(slot("dump"));
    const focus = box(byId("focus"));
    const pile = box(slot("focus"));
    const stuck = box(byId("stuck"));
    const knot = box(slot("stuck"));
    const late = box(byId("late"));
    const week = box(slot("late"));
    const why = box(byId("why"));
    const gap = box(slot("why"));
    const end = box(byId("end"));
    const palm = box(slot("end"));

    const right = phone ? width - 1 : width - Math.max(40, width * 0.045);
    const left = phone ? 1 : Math.max(40, width * 0.045);

    head = phone
      ? { x: width * 0.66, y: 190, scale: 2 }
      : { x: width - Math.max(210, width * 0.17), y: hero.h * 0.4, scale: Math.min(width / 400, 3.9) };

    // From the shoulder, down the edge of the hero.
    route.add(
      [head.x + 20 * head.scale, head.y + 20 * head.scale],
      [head.x + (phone ? 30 : 42) * head.scale, head.y + 46 * head.scale],
    );
    if (phone) route.add([width - 2, 350], [width - 1, hero.h * 0.8]);
    else route.add([width * 0.8, hero.h * 0.9], [width * 0.5, hero.h + 40]);

    // Around the thoughts.
    route.add([right, dump.y + dump.h * 0.24], [right, chips.y + chips.h * 0.55]);
    route.mark("dump", phone ? right : chips.x + chips.w * 0.7, chips.y + chips.h * (phone ? 0.7 : 0.94));
    route.add(
      [phone ? width * 0.6 : chips.x + chips.w * 0.3, chips.y + chips.h + (phone ? 40 : 70)],
      [phone ? left : left + width * 0.1, focus.y + (phone ? 30 : 60)],
    );

    // Under the one card that stays.
    if (phone) route.add([left, focus.y + focus.h * 0.4]);
    else route.add([left, pile.y + pile.h * 0.25], [left + 20, pile.y + pile.h * 0.85]);
    route.mark("focus", pile.x + pile.w * (phone ? 0.5 : 0.45), pile.y + pile.h * (phone ? 0.82 : 0.72));
    route.add([phone ? width * 0.8 : width * 0.55, focus.y + focus.h - (phone ? 10 : 30)]);
    route.add([phone ? right : width * 0.8, stuck.y + (phone ? 60 : 70)]);

    // The knot: two wobbly turns that relax into a line as slack goes to 1.
    const cx = knot.x + knot.w * 0.5;
    const cy = knot.y + knot.h * 0.46;
    const r = Math.min(knot.w, knot.h) * (phone ? 0.3 : 0.33);
    if (phone) route.add([right, stuck.y + stuck.h * 0.35]);
    route.add([cx + r * 1.1, cy - r * 0.9]);
    for (let i = 0; i < 17; i++) {
      const t = (i / 16) * Math.PI * 4 - 1;
      const q = 1 + 0.42 * Math.sin(t * 1.5 + 0.6);
      const tied: Point = [cx + Math.cos(t) * r * q * 0.92, cy + Math.sin(t) * r * q * 0.8];
      const loose: Point = [cx + r * (phone ? 1.35 : 1.9), cy - r + (i / 16) * r * 2.2];
      route.add([tied[0] + (loose[0] - tied[0]) * slack, tied[1] + (loose[1] - tied[1]) * slack]);
    }
    route.mark("stuck", cx, knot.y + knot.h + 20);

    // Pick up Tuesday, put it down on Thursday.
    const day = week.w / 4;
    const grip = week.y + (phone ? 235 : 262);
    calendar = { x: week.x + day * 0.5, day };
    route.add(
      [phone ? left : width * 0.3, late.y + (phone ? 30 : 20)],
      [left, late.y + late.h * 0.3],
      [left - (phone ? 6 : 10), week.y + 70],
    );
    route.mark("pick", week.x + day * 0.5, grip);
    route.add([week.x + day * 1.5, grip + 26]);
    route.mark("drop", week.x + day * 2.5, grip + 44);
    route.add([right, week.y + week.h + 50], [phone ? right : width * 0.6, why.y + 30]);

    // One idle loop beside the story.
    if (phone) {
      route.add([right + 4, why.y + why.h * 0.5], [right + 4, why.y + why.h * 0.86], [width * 0.6, why.y + why.h - 30]);
    } else {
      for (let i = 0; i < 9; i++) {
        const t = (i / 8) * Math.PI * 2;
        route.add([
          gap.x + gap.w * 0.42 + Math.sin(t) * 150,
          gap.y + gap.h * 0.4 + why.h * 0.02 - Math.cos(t) * 150 + i * 12,
        ]);
      }
    }

    // Down and back up into a high five.
    route.add([phone ? left + 20 : width * 0.36, why.y + why.h], [phone ? right : width * 0.62, end.y + (phone ? 80 : 60)]);
    if (phone) route.add([right, end.y + end.h * 0.4]);
    else route.add([right, end.y + end.h * 0.35], [right - 10, palm.y + palm.h * 0.85]);
    route.add([palm.x + palm.w * 0.62, palm.y + palm.h * 0.95]);
    route.mark("end", palm.x + palm.w * 0.5, palm.y + palm.h * 0.5);
    return route;
  }

  function makePieces(count: number) {
    const stroke = (parent: Element, color: string, w: number) => {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", String(w));
      parent.appendChild(path);
      return path;
    };
    shadow.replaceChildren();
    limb.replaceChildren();
    shadowPieces = [];
    limbPieces = [];
    for (let i = 0; i < count; i++) {
      shadowPieces.push(stroke(shadow, TEAL, thickness));
      const g = document.createElementNS(SVG_NS, "g");
      stroke(g, INK, thickness);
      stroke(g, ORANGE, thickness - (thickness > 40 ? 9 : 7));
      limb.appendChild(g);
      limbPieces.push(g);
    }
    shown = -1;
  }

  function build() {
    width = world.clientWidth;
    height = world.scrollHeight;
    const wanted = isPhone() ? 32 : 58;
    trace = traceArm(plan(), isPhone() ? 9 : 13);
    deepest = deepestSoFar(trace.points);
    sections = {};
    for (const id of ["dump", "focus", "stuck", "late", "why", "end"]) {
      const b = box(byId(id));
      sections[id] = { top: b.y, bottom: b.y + b.h };
    }

    const count = Math.ceil((trace.points.length - 1) / PIECE);
    if (count !== limbPieces.length || wanted !== thickness) {
      thickness = wanted;
      makePieces(count);
    }
    const offset = thickness > 40 ? 9 : 6;
    for (let i = 0; i < count; i++) {
      // Each piece starts a little early so no seam shows at the joins.
      const from = i * PIECE;
      shadowPieces[i].setAttribute("d", pathData(trace.points, from - 2, from + PIECE, offset));
      limbPieces[i].children[0].setAttribute("d", pathData(trace.points, from - 1, from + PIECE));
      limbPieces[i].children[1].setAttribute("d", pathData(trace.points, from - 2, from + PIECE));
    }

    mango.setAttribute("transform", `translate(${head.x} ${head.y}) scale(${head.scale}) translate(-60 -62)`);
    const grip = `M52 78C20 82 12 50 16 ${-head.y / head.scale + 50}`;
    Array.from(holdArm.children).forEach((path, i) => {
      path.setAttribute("d", grip);
      path.setAttribute("stroke-width", String((thickness / head.scale) * (i ? 0.84 : 1)));
    });
    world.dataset.ready = "true";
  }

  function wantedReach() {
    const { length, marks } = trace;
    const y = window.scrollY + window.innerHeight * (isPhone() ? 0.62 : 0.66);
    if (y > deepest[deepest.length - 1]) return length;
    let wanted = Math.max(distanceAtDepth(deepest, y), Math.min(isPhone() ? 150 : 200, length));
    // Once a section is properly on screen, the hand finishes the job there.
    const middle = window.scrollY + window.innerHeight * 0.5;
    for (const [id, share] of [["dump", 0.4], ["focus", 0.3], ["stuck", 0.25], ["end", 0.2]] as const) {
      const s = sections[id];
      if (middle > s.top + (s.bottom - s.top) * share) wanted = Math.max(wanted, marks[id]);
    }
    return Math.min(wanted, length);
  }

  function draw(time: number) {
    const { points, marks, length } = trace;
    if (points.length < 2) return;
    const wanted = wantedReach();
    if (still) reach = wanted;
    else {
      const step = (wanted - reach) * 0.13;
      reach += Math.max(-130, Math.min(130, step));
      if (Math.abs(wanted - reach) < 0.5) reach = wanted;
    }

    const last = Math.floor(reach / STEP / PIECE);
    if (last !== shown) {
      limbPieces.forEach((piece, i) => {
        const display = i <= last ? "" : "none";
        if (piece.style.display !== display) piece.style.display = shadowPieces[i].style.display = display;
      });
      shown = last;
    }

    const i = Math.max(1, Math.min(points.length - 1, Math.floor(reach / STEP)));
    const [x, y] = points[i];
    const [bx, by] = points[Math.max(0, i - 5)];
    const atEnd = reach > length - STEP * 2;
    const angle = atEnd ? -90 : (Math.atan2(y - by, x - bx) * 180) / Math.PI;
    const wave = still ? 0 : Math.sin(time / 420) * 5;
    const scale = (isPhone() ? 0.62 : 1) * (atEnd ? 1.75 : 1) * (1 + bounce * 0.35);
    bounce = bounce < 0.01 ? 0 : bounce * 0.9;
    hand.setAttribute("transform", `translate(${x} ${y}) rotate(${angle + wave}) scale(${scale})`);

    for (const id of ["dump", "focus"]) byId(id).toggleAttribute("data-on", reach > marks[id] - 60);

    // The task card rides along with the hand between the two days.
    const trip = calendar.day * 2;
    const moved =
      reach < marks.pick ? 0 : reach > marks.drop ? trip : Math.max(0, Math.min(trip, x - calendar.x));
    dragged.style.transform = `translateX(${moved}px)`;
    const note = moved > trip * 0.95 ? "Now Thursday" : "Was Tuesday";
    if (draggedNote.textContent !== note) draggedNote.textContent = note;

    const middle = window.scrollY + window.innerHeight * 0.5;
    for (const link of links) {
      const s = sections[link.hash.slice(1)];
      if (s && middle >= s.top && middle < s.bottom) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }

  function loop(time: number) {
    draw(time);
    frame = requestAnimationFrame(loop);
  }

  function onScroll() {
    if (still) draw(0);
  }

  function onPointer(e: PointerEvent) {
    if (still || window.scrollY > window.innerHeight) return;
    const dx = e.clientX - head.x;
    const dy = e.clientY + window.scrollY - head.y;
    const d = Math.hypot(dx, dy) || 1;
    eyes.setAttribute("transform", `translate(${(dx / d) * 2.2} ${(dy / d) * 2})`);
  }

  const resize = new ResizeObserver(() => {
    if (world.clientWidth === width && world.scrollHeight === height) return;
    build();
    if (still) draw(0);
  });

  build();
  draw(0);
  resize.observe(world);
  document.fonts.ready.then(() => {
    if (!world.isConnected) return;
    build();
    if (still) draw(0);
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer);

  return {
    setStill(value) {
      still = value;
      cancelAnimationFrame(frame);
      if (still) draw(0);
      else frame = requestAnimationFrame(loop);
    },
    setUntied(value) {
      const goal = value ? 1 : 0;
      if (slack === goal) return;
      cancelAnimationFrame(knotFrame);
      const from = slack;
      const start = performance.now();
      const tick = (now: number) => {
        const u = still ? 1 : Math.min(1, Math.max(0, (now - start) / 800));
        const wasPast = reach >= trace.marks.stuck;
        slack = from + (goal - from) * (1 - (1 - u) ** 3);
        build();
        // The arm just changed length, so keep the hand where it was.
        if (wasPast) reach = wantedReach();
        if (still) draw(0);
        if (u < 1) knotFrame = requestAnimationFrame(tick);
      };
      tick(start);
    },
    highFive() {
      if (!still) bounce = 1;
    },
    destroy() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(knotFrame);
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    },
  };
}

export function useLongArm({ world, still, untied, fives }: Options, rigRef: { current: Rig | null }) {
  useEffect(() => {
    if (!world.current) return;
    const rig = createRig(world.current);
    rigRef.current = rig;
    return () => {
      rig.destroy();
      rigRef.current = null;
    };
  }, [world, rigRef]);
  useEffect(() => rigRef.current?.setStill(still), [still, rigRef]);
  useEffect(() => rigRef.current?.setUntied(untied), [untied, rigRef]);
  useEffect(() => {
    if (fives > 0) rigRef.current?.highFive();
  }, [fives, rigRef]);
}

export type { Rig };
