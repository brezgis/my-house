// The household staff: three robots who run the place (Bartholomew, Mortimer
// and Fig), Sir Reginald the vacuum, and two gardeners outside (Bramble and
// Thistle, staff/gardeners.js, on their own outdoor plan, staff/outdoor.js). main.js calls hireStaff(ctx) once the
// house is built. Everything here is optional to the rest of the house.
//
// URL parameters (for testing):
//   ?staffdemo=1|robots|drinks|reggie|treat|garden   stage the cast in front of the camera (use with view=)
//   ?stafftime=N                        run the household N seconds before the first frame
//   ?staffseed=N                        fix the dice
//
// Files: staff/nav.js (walkable grid, A*, path following), engine faculty/agent.js (tasks
// as generators), staff/robots.js (the policy), staff/roomba.js, staff/talk.js
// (the conversation card), staff/drinks.js (menu and glassware), staff/models.js
// (bodies), staff/lines.js (what they say), shared/dialogue (speech bubbles, the card, whose turn it is, what is remembered: engine/docs/dialogue.md).

import { prepareWith } from 'shared/engine/ready.js';
import { makeNav } from './staff/nav.js';
import { makeDialogue } from 'shared/dialogue/company.js';
import { PACE } from 'shared/dialogue/pace.js';
import { useThree } from './staff/models.js';
import { useThreeDrinks, buildDrink, setFill, MENU, GARDEN_GIFTS } from './staff/drinks.js';
import { Robot } from './staff/robots.js';
import { Roomba } from './staff/roomba.js';
import { makeOutdoor } from './staff/outdoor.js';
import { Gardener, gardenSpots } from './staff/gardeners.js';
import { POIS } from './staff/lines.js';
import { rngFrom } from 'shared/faculty/agent.js';

const PLAN_W = 43.33;
const wx = X => X - PLAN_W / 2, wz = Y => -Y;

export function hireStaff(ctx) {
  const { THREE, scene, camera } = ctx;
  useThree(THREE); useThreeDrinks(THREE, scene);
  const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
  const headless = !!ctx.headless;
  const nav = makeNav(ctx);
  const group = new THREE.Group(); group.name = 'staff'; group.userData.staff = true; scene.add(group);
  nav.rebuild(group);
  const out = makeOutdoor(ctx); out.rebuild();

  const seed = Number(Q.get('staffseed') ?? ctx.seed ?? Math.floor(Math.random() * 1e9));
  const H = {
    ctx, nav, group, THREE, now: 0, dt: 1 / 60, rnd: rngFrom(seed), day: ctx.day,
    visitor: { present: false, pressing: null, pressT: 0, since: 0, outside: false, outSince: 0, x: 0, y: 0, z: 0, f: 0, fx: 0, fz: -1, speed: 0, dx: 0, dz: -1, px: 0, pz: 0, room: null, roomSince: 0, poi: null, poiSince: 0, aimed: null, holding: null },
    // what the household remembers about this visit
    mem: { greeted: false, met: new Set(), asked: new Set(), rooms: new Set(), drinks: [], lastDrink: null, finished: false, lastSip: -1e9, toldDark: false },
    robots: [], gardeners: [], cats: [], roomba: null, out, spots: {}, empties: [],
    host: null, lastBanter: -60, lastOffer: -60, lastHostEnd: -999, lastNod: 0, hourSaid: -999,
    roomSaid: {}, poiSaid: new Map(),
    events: { lines: 0, greets: 0, hosts: 0, fetches: 0, deliveries: 0, drinksTaken: 0, setDown: 0, cleared: 0, doors: 0, banter: 0, tidies: 0, bumps: 0, asks: 0, choices: 0, looks: 0, lamps: 0 },
  };
  H.dialogue = makeDialogue(THREE, camera, H, { pace: PACE.brisk, colliders: ctx.colliders, far: 34, room: () => H.visitor.room, rnd: H.rnd, headless }); H.bubbles = H.dialogue.bubbles; H.talk = H.dialogue.talk;

  // One of a pool, and nothing again until everything in it has been said once: on this visit or the last (dialogue/memory.js)
  H.bag = H.dialogue.pick;
  const camFloor = () => nav.floorOf(camera.position.y - 4);
  H.see = (a, b) => (a.f ?? 0) === (b.f ?? 0) && nav.see(a.f ?? 0, a.x, a.z, b.x, b.z);
  H.near = (a, d) => { const v = H.visitor; return v.present && v.f === a.f && Math.hypot(v.x - a.x, v.z - a.z) < d && (a.outdoor ? out.see(0, v.x, v.z, a.x, a.z) : nav.see(v.f, v.x, v.z, a.x, a.z)); };      // the indoor plan ends at the walls: the garden has its own
  H.busyTalking = () => { const v = H.visitor; return [...H.robots, ...H.gardeners].some(r => r.bubble.talking(H.now) && Math.hypot(r.x - v.x, r.z - v.z) < 20); };
  H.guestsTalking = () => { const g = H.ctx?.guestTalk; return !!g && (g.open() || g.near()); };      // a guest has the floor (friends/party.js)
  // Doorways: the doors, the narrower cased openings, and the foot and head of the stair (as the friends count them)
  H.nearDoor = (f, x, z, r) => {
    for (const d of nav.doors) if (d.staffFloor === f && Math.hypot(d.cx - x, d.cz - z) < r) return true;
    const y = nav.FLOORS[f], pad = r - 0.4;
    for (const p of nav.passages) { if (Math.abs(p.y - y) > 1) continue; if (p.alongX ? (x > p.x0 - 0.3 && x < p.x1 + 0.3 && z > p.z0 - pad && z < p.z1 + pad) : (z > p.z0 - 0.3 && z < p.z1 + 0.3 && x > p.x0 - pad && x < p.x1 + pad)) return true; }
    const st = nav.stair; if (st) { const c = f ? st.hi : st.lo; if (Math.hypot(nav.cx(c) - x, nav.cz(c) - z) < r + 0.6) return true; }
    return false;
  };
  // The visiting friends (friends/party.js), when there are any: people too
  const party = () => (typeof window !== 'undefined' ? window.__friends?.P : null) ?? ctx.party?.P ?? null;
  H.guests = () => party()?.guests ?? [];
  const guestIn = g => g.state === 'here' && !g.out;
  // Is anybody else standing at (or bound for) (x, z)? For choosing a place to wait.
  H.taken = (self, f, x, z, r) => {
    for (const o of H.robots) if (o !== self && o.f === f && (Math.hypot(o.x - x, o.z - z) < r || (o.m.goal && o.m.path && o.m.goal.f === f && Math.hypot(o.m.goal.x - x, o.m.goal.z - z) < r) || (o.aside?.phase && Math.hypot(o.aside.x - x, o.aside.z - z) < r))) return true;
    for (const g of H.guests()) if (guestIn(g) && g.m.f === f && Math.hypot(g.m.x - x, g.m.z - z) < r) return true;
    return false;
  };
  H.anyoneNear = (x, z, r) => {
    const v = H.visitor;
    if (v.present && Math.hypot(v.x - x, v.z - z) < r) return true;
    return [...H.robots, ...H.gardeners, H.roomba].some(a => a && Math.hypot(a.x - x, a.z - z) < r);
  };
  // Is someone standing at (x, z), from the point of view of `self`? Robots give the guest a wide berth
  // unless they are the one attending her.
  // Stepping away from somebody is always allowed: pressed up against them, that is the only way out.
  H.blocked = (self, x, z, r) => {
    const v = H.visitor, sx = self.x, sz = self.z;
    if (v.present && v.f === self.f) {
      const attending = self === H.host || self.carrying, d = Math.hypot(v.x - x, v.z - z);
      const giving = self instanceof Robot && self.aside?.phase === 1 && !self.aside.who;      // (on its way out of her way: round her, as near as she would come herself, not waiting on her to go first)
      if (d < (giving ? 2.2 : r + (self instanceof Robot && !attending ? 2.2 : 0.35)) && d < Math.hypot(v.x - sx, v.z - sz) + 0.05) return true;
    }
    if (self instanceof Robot) {
      for (const o of H.robots) if (o !== self && o.f === self.f) { const d = Math.hypot(o.x - x, o.z - z); if (d < r + 0.3 && d < Math.hypot(o.x - sx, o.z - sz) + 0.05) return true; }
      for (const o of H.gardeners) if (o !== self && o.f === self.f && Math.hypot(o.x - x, o.z - z) < r + 0.3) return true;
      if (!self.outdoor) for (const g of H.guests()) if (guestIn(g) && g.m.f === self.f) { const d = Math.hypot(g.m.x - x, g.m.z - z); if (d < r + 0.5 && d < Math.hypot(g.m.x - sx, g.m.z - sz) + 0.05) return true; }
    }
    return false;
  };
  // Sound: little chirps, quieter with distance
  const vol = a => { const v = H.visitor; if (!v.present || headless) return 0; const d = Math.hypot(v.x - a.x, v.z - a.z) + Math.abs(v.f - a.f) * 30; return 1 / (1 + (d / 10) ** 2); };
  H.chirp = (notes, v0, a, gap = 0.075) => { const k = vol(a) * v0; if (k < 0.004) return; notes.forEach((n, i) => ctx.sound?.note?.(n, i * gap, 0.22, k)); };
  // Light the candle nearest the guest (the staff's answer to "it's dark in here")
  H.lightNearbyLamp = () => {
    const v = H.visitor; let best = null, bd = 16;
    for (const it of ctx.interact) {
      let l = ''; try { l = it.label?.() ?? ''; } catch { /* not ours to worry about */ }
      if (!/^light the candle/.test(l)) continue;
      const d = Math.hypot(it.x - v.x, it.z - v.z) + Math.abs(it.y - v.y - 3); if (d < bd) { bd = d; best = it; }
    }
    if (best) { best.act(); H.events.lamps++; }
  };

  // ---- Drinks: made on trays, held in the hand, set down, cleared -------------------------------
  H.makeDrink = d => buildDrink(d);
  H.fill = (g, f, t = H.now) => { g.userData.fill = f; setFill(g, f, t); };
  let held = null, heldAt = 0;
  // o: { fill, bites, again } when she picks up one she set down earlier
  H.hold = (d, g, o = {}) => {
    const v = H.visitor;
    if (held || emptyInHand()) { const s = surfaceNear(v) ?? feetOf(v); putDown(s, H.rnd() * 6); }      // a new one: the old one goes down beside her, not into thin air
    g = g ?? H.makeDrink(d); g.removeFromParent(); group.add(g);
    const fill = o.fill ?? 1; if (!d.food) H.fill(g, fill);
    held = { d, g, since: H.now - (d.gift ? 0 : (1 - fill) * (d.last ?? 75)), s0: o.s0 ?? g.scale.x, bites: o.bites ?? 0, from: o.from ?? null, at: H.now }; heldAt = performance.now();
    v.holding = d;
    if (o.again) { H.bubbles.toast(`You pick up the ${d.name} again.`, H.now, 2.5); return; }
    H.mem.drinks.push(d.id); H.mem.lastDrink = d; H.mem.finished = false;
    H.bubbles.toast(`You take the ${d.name}.${H.mem.toldSip ? '' : d.food || d.gift ? ' Press Q to eat.' : ' Press Q to sip.'}`, H.now, 4); H.mem.toldSip = true;
  };
  // ---- The other hand: what the staff gave her can be set down anywhere and picked up again ------
  // hands/carry.js finds the place (the same care as for anything else held) and calls place();
  // the glass stays with what is left in it. An empty one is for the staff to clear (robots.js).
  const VESSEL = { teacup: 'teacup', demitasse: 'espresso cup', latte: 'glass', phin: 'glass', tumbler: 'tumbler', highball: 'glass', wine: 'wine glass', rocks: 'tumbler', mug: 'mug' };
  const vesselOf = d => VESSEL[d.vessel] ?? 'glass';
  H.vesselOf = vesselOf;
  const emptyInHand = () => H.empties.find(e => e.inHand);
  const feetOf = v => ({ x: v.x + v.fx * 1.2, y: nav.floorY(v.f, v.x + v.fx * 1.2, v.z + v.fz * 1.2), z: v.z + v.fz * 1.2 });
  H.drinksDown = [];
  ctx.otherHand = {
    name: () => (held ? held.d.name : emptyInHand() ? `empty ${vesselOf(emptyInHand().d)}` : null),
    size: () => { const d = held?.d ?? emptyInHand()?.d; return d?.food || d?.gift ? { w: 0.3, h: 0.24, d: 0.3 } : d?.vessel === 'wine' || d?.vessel === 'highball' ? { w: 0.26, h: 0.6, d: 0.26 } : { w: 0.34, h: 0.4, d: 0.34 }; },
    at: () => heldAt,
    place: (s, yaw) => putDown(s, yaw),
  };
  function putDown(s, yaw) {
    const v = H.visitor; let rec;
    if (held) {
      const d = held.d, g = held.g;
      rec = { g, d, fill: d.food || d.gift ? 1 : Math.max(0.06, 1 - (H.now - held.since) / (d.last ?? 75)), bites: held.bites, s0: held.s0 };
      held = null; v.holding = null; H.mem.lastSip = H.now;
    } else {
      const e = emptyInHand(); if (!e) return false;
      H.empties.splice(H.empties.indexOf(e), 1); rec = { g: e.g, d: e.d, fill: 0, empty: true };
    }
    rec.g.position.set(s.x, s.y, s.z); rec.g.rotation.set(0, yaw, 0); rec.g.visible = true;
    if (rec.d.food && held === null) rec.g.scale.setScalar(rec.s0 * (1 - 0.27 * Math.min(rec.bites ?? 0, 3)));
    Object.assign(rec, { x: s.x, y: s.y, z: s.z, f: v.f, outside: v.outside, t: H.now });
    leaveDown(rec); H.events.putDown = (H.events.putDown ?? 0) + 1;
    return true;
  }
  function leaveDown(rec) {
    rec.ent = { x: rec.x, y: rec.y + 0.25, z: rec.z, reach: 5.5, size: 0.5, label: () => (held || emptyInHand() ? '' : `pick up the ${rec.empty ? 'empty ' + vesselOf(rec.d) : rec.d.name}`), act: () => pickUpDown(rec) };
    ctx.interact.push(rec.ent);
    (rec.empty ? H.empties : H.drinksDown).push(rec);
  }
  H.forgetDown = rec => { const i = ctx.interact.indexOf(rec.ent); if (i >= 0) ctx.interact.splice(i, 1); for (const L of [H.empties, H.drinksDown]) { const j = L.indexOf(rec); if (j >= 0) L.splice(j, 1); } };
  function pickUpDown(rec) {
    if (held || emptyInHand()) return;
    H.forgetDown(rec); rec.claimed = null;
    if (rec.empty) { H.empties.push({ g: rec.g, d: rec.d, inHand: true, x: rec.x, y: rec.y, z: rec.z, f: rec.f, outside: rec.outside, t: H.now }); heldAt = performance.now(); return; }
    H.hold(rec.d, rec.g, { fill: rec.fill, bites: rec.bites, s0: rec.s0, again: true });
  }
  H.putDownHeld = (s, yaw = 0) => putDown(s, yaw);      // (for the test page)
  H.menuItem = id => MENU.find(m => m.id === id);
  H.otherFill = () => (held && !held.d.gift ? Math.max(0.06, 1 - (H.now - held.since) / (held.d.last ?? 75)) : held ? 1 : 0);
  // Sipping and eating: Q, or E / a tap with nothing in front of you. A drink goes down a sixth at a
  // sip (it also goes down slowly by itself); food goes in three bites; a strawberry in one.
  let sipAt = -1e9;
  const QS = new URLSearchParams(location.search), sipTest = QS.has('sip') ? Number(QS.get('sip')) : null;      // test hooks: ?hold=latte|croissant &sip=0.5
  if (QS.has('hold')) setTimeout(() => { const id = QS.get('hold'), d = MENU.find(m => m.id === id); if (d) H.hold(d); else ctx.interact.find(i => i.label?.().includes(id))?.act(); }, 1500);
  H.sip = () => {
    if (!held || H.now - sipAt < 1.25) return false;
    sipAt = H.now; const d = held.d;
    if (d.food) { if (++held.bites >= (d.bites ?? 3)) held.gone = true; }
    else if (d.gift) held.gone = d.vessel !== 'flower';
    else held.since -= (d.last ?? 75) / 6;
    return true;
  };
  ctx.sip = H.sip;
  // Q eats or sips, whichever hand it is in (hands/carry.js joins in through ctx.sip); B is the same key, for those used to it
  addEventListener('keydown', e => { if ((e.code === 'KeyQ' || e.code === 'KeyB') && !e.repeat && ctx.mode === 'walk' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName ?? '')) (ctx.sip ?? H.sip)(); });
  // (The croissants, the bread and the cake stand are on the one list of food, hands/things.js: E takes one, Q eats it.)
  // A surface near the guest to put an empty on: a table, a counter, a sideboard
  function surfaceNear(v) {
    const F = nav.FLOORS[v.f]; let best = null, bd = 7;
    for (const c of ctx.colliders) {
      if (c.off || c.staff || c.y1 < F + 1.3 || c.y1 > F + 3.4 || c.y0 > F + 0.5 || (c.x1 - c.x0) * (c.z1 - c.z0) > 70 || Math.min(c.x1 - c.x0, c.z1 - c.z0) < 0.9) continue;
      const x = Math.max(c.x0 + 0.3, Math.min(c.x1 - 0.3, v.x)), z = Math.max(c.z0 + 0.3, Math.min(c.z1 - 0.3, v.z)), d = Math.hypot(x - v.x, z - v.z);
      if (d < bd && nav.see(v.f, v.x, v.z, x, z)) { bd = d; best = { x, y: c.y1 + 0.005, z }; }
    }
    return best;
  }
  const tmpV = new THREE.Vector3(), tmpR = new THREE.Vector3();
  function holdUpdate() {
    if (!held) return;
    const v = H.visitor, g = held.g, age = H.now - held.since, LAST = held.d.last ?? 75;
    const sk = sipTest ?? (H.now - sipAt) / 1.1, bell = sk > 0 && sk < 1 ? Math.sin(Math.PI * sk) : 0;      // the hand comes up to the mouth and back
    if (held.gone && sk >= 0.55) held.since = -1e9;
    if (held.d.gift && (H.now - held.since > LAST || !v.present)) { if (v.present) H.bubbles.toast(held.d.done, H.now, 4); group.remove(g); held = null; v.holding = null; H.mem.lastSip = H.now; return; }
    if (!held.d.gift) H.fill(g, Math.max(0.06, 1 - age / LAST));
    if (age > LAST || !v.present) {
      // finished: set it down nearby, or keep holding the empty until someone takes it
      held = null; v.holding = null; H.mem.finished = true; H.mem.lastSip = H.now;
      const s = v.present ? surfaceNear(v) : null;
      if (s) { g.position.set(s.x, s.y, s.z); g.rotation.set(0, H.rnd() * 6, 0); leaveDown({ g, d: g.userData.drink, fill: 0, empty: true, x: s.x, y: s.y, z: s.z, f: v.f, outside: v.outside, t: H.now }); H.events.setDown++; H.bubbles.toast(`You set the empty ${g.userData.drink.name.replace(/^(cup|glass) of /, '')} down.`, H.now, 3.5); }
      else if (v.present) { H.empties.push({ g, d: g.userData.drink, inHand: true, x: v.x, y: v.y, z: v.z, f: v.f, outside: v.outside, t: H.now }); H.bubbles.toast(`You finish the ${g.userData.drink.name}.`, H.now, 3.5); }
      else group.remove(g);
      return;
    }
    if (headless) return;
    camera.getWorldDirection(tmpV); tmpR.set(-tmpV.z, 0, tmpV.x).normalize();
    g.position.copy(camera.position).addScaledVector(tmpV, 0.95 - 0.42 * bell).addScaledVector(tmpR, 0.4 - 0.33 * bell); g.position.y -= 0.6 - 0.34 * bell - Math.sin(H.now * 1.3) * 0.006;
    if (held.from) { const k = Math.min(1, (H.now - held.at) / 0.45), e = k * k * (3 - 2 * k); g.position.lerpVectors(held.from, g.position, e); if (k >= 1) held.from = null; }      // from the tray to her hand
    g.rotation.order = 'YXZ'; g.rotation.set(0.75 * bell, Math.atan2(-tmpV.x, -tmpV.z) + 0.5, 0);
    if (held.d.food) g.scale.setScalar(held.s0 * (1 - 0.27 * Math.min(held.bites, 3) * (sk > 0.5 || held.bites === 0 ? 1 : (held.bites - 1) / held.bites)));
  }
  // Empty cups the guests have set down (window.__friends.cups(), friends.js): on the list for clearing like
  // hers, never one in a guest's hand. Looked at twice a second; one that has gone (drunk again, taken) drops off.
  let cupsAt = 0;
  function guestCups() {
    if (H.now < cupsAt) return; cupsAt = H.now + 0.5;
    let cups = null; try { cups = typeof window !== 'undefined' ? window.__friends?.cups?.() : null; } catch { cups = null; }
    const live = new Set();
    if (Array.isArray(cups)) for (const c of cups) {
      if (c.held || !c.empty) continue;
      live.add(c.obj ?? c);
      if (H.empties.some(e => e.guest && e.key === (c.obj ?? c))) continue;
      H.empties.push({ guest: true, key: c.obj ?? c, cup: c, g: null, d: { name: 'cup', vessel: 'teacup' }, x: c.x, y: c.y, z: c.z, f: c.outside ? 0 : nav.floorOf(c.y + 0.5), outside: !!c.outside, t: H.now });
    }
    for (let i = H.empties.length - 1; i >= 0; i--) { const e = H.empties[i]; if (e.guest && !live.has(e.key) && !e.claimed) H.empties.splice(i, 1); }
  }
  function emptiesUpdate() {
    guestCups();
    const v = H.visitor;
    for (const e of H.empties) if (e.inHand) {
      if (!v.present) { group.remove(e.g); H.empties.splice(H.empties.indexOf(e), 1); return; }
      e.x = v.x; e.y = v.y; e.z = v.z; e.f = v.f; e.outside = v.outside;
      if (!headless) { camera.getWorldDirection(tmpV); tmpR.set(-tmpV.z, 0, tmpV.x).normalize(); e.g.position.copy(camera.position).addScaledVector(tmpV, 0.95).addScaledVector(tmpR, 0.4); e.g.position.y -= 0.6; }
    }
  }
  H.takeEmpty = (e, robot) => {
    H.forgetDown(e);
    if (e.guest) {      // a guest's cup: friends.js lets it go at the moment the hand reaches it, or says no
      let ok = false; try { ok = !!window.__friends?.takeCup?.(e.key) || !!window.__friends?.takeCup?.(e.cup); } catch { ok = false; }
      if (!ok) return false;
      e.g = H.makeDrink(MENU.find(m => m.id === 'tea')); H.fill(e.g, 0); H.events.guestCups = (H.events.guestCups ?? 0) + 1;
    }
    e.g.removeFromParent(); e.g.position.set(0, 0, 0); e.g.rotation.set(0, 0, 0);
    robot.body.slot.add(e.g); robot.body.tray.visible = true; H.events.cleared++;
    if (e.inHand) H.bubbles.toast(`${robot.name} takes the empty from you.`, H.now, 3);
  };

  // ---- Places in the house that matter to the household --------------------------------------
  function findSpots() {
    const S = { lookouts: [], rest: {} };
    for (const w of ctx.house.windows) {
      const f = nav.floorOf(w.fl + 1), mid = (w.u0 + w.u1) / 2, pt = d => (w.isX ? [wx(mid), wz(w.c + w.sg * d)] : [wx(w.c + w.sg * d), wz(mid)]);
      const [lx, lz] = pt(2.4), lc = nav.nearest(f, lx, lz, 2, 2.5, true);
      if (lc >= 0) S.lookouts.push({ f, x: pt(0)[0], z: pt(0)[1], ax: nav.cx(lc), az: nav.cz(lc) });
    }
    const snap = (f, X, Y, need = 2, r = 4) => { const c = nav.nearest(f, wx(X), wz(Y), need, r, true); return c < 0 ? null : { f, x: nav.cx(c), z: nav.cz(c) }; };
    // a place to wait a while: in a room, off the ways through
    const post = (f, X, Y, r = 4) => { const c = nav.nearest(f, wx(X), wz(Y), 3, r, true, c => !nav.floors[f].lane[c]); return c < 0 ? null : { f, x: nav.cx(c), z: nav.cz(c) }; };
    const bar = snap(0, 36.6, 19.6); if (bar) S.bar = { ...bar, fx: wx(36.6), fz: wz(17.6) };
    const kit = snap(0, 34.6, 24.6); if (kit) S.kitchen = { ...kit, fx: wx(32.4), fz: wz(24.4) };
    S.rest = { barty: post(0, 14.9, 17.8, 3) ?? post(0, 10, 8), mort: post(0, 39.5, 26.5) ?? post(0, 40, 12), fig: post(1, 6, 26) ?? post(1, 10, 8) };      // (Fig's used to be the upstairs hall)
    // Reginald's dock: against a wall in the living room (it was in front of the office door)
    { const c = nav.nearest(0, wx(17.6), wz(27.6), 2, 3, false, c => !nav.floors[0].lane[c]); S.dock = c >= 0 ? { f: 0, x: nav.cx(c), z: nav.cz(c) } : snap(0, 20.7, 21.4, 2, 3); }
    H.spots = S;
  }
  findSpots();

  // ---- Hire everyone ---------------------------------------------------------------------------
  H.robots = ['barty', 'mort', 'fig'].map((k, i) => new Robot(H, k, i));
  H.roomba = new Roomba(H);
  H.gspots = gardenSpots(out, ctx);
  H.gardeners = [new Gardener(H, 'bramble', 3, out), new Gardener(H, 'thistle', 4, out)];
  for (const [g, x, z] of [[H.gardeners[0], -13, 41], [H.gardeners[1], 86, -100]]) { const c = out.nearest(0, x, z, 1.2, 12); if (c >= 0) g.m.place(out.cx(c), out.cz(c), 0); }
  H.roomba.dock = H.spots.dock ? { ...H.spots.dock, yaw: 0 } : null;
  const place = (a, f, X, Y, need) => { const c = nav.nearest(f, wx(X), wz(Y), need, 8); if (c >= 0) a.m.place(nav.cx(c), nav.cz(c), f); else { const s = nav.randomSpot(f, need, H.rnd); if (s) a.m.place(s.x, s.z, f); } };
  place(H.robots[0], 0, 33.0, 19.6, 2);          // Barty at the coffee bar
  place(H.robots[1], 0, 36.0, 25.0, 2);          // Mort in the kitchen
  place(H.robots[2], 1, 8.0, 22.0, 2);           // Fig upstairs, in the library
  place(H.roomba, 0, 34.0, 6.0, 2);              // Reginald in the dining room
  H.robots.forEach((r, i) => { r.m.yaw = i * 2; });

  // ---- Bodies the visitor cannot walk through ----------------------------------------------------
  // One collider per character, moved every frame (marked staff, so our own plans ignore them), and a round
  // body for the walker (walk.js bodies): she slows as she comes up to one and stops a polite step short, never
  // against the box. Nobody is shoved: if she keeps walking into one, it gives way by its own manners, along its
  // own plan to a free place, at its own pace (robots.js manners, roomba.js), or stands its ground if there is none.
  const bodies = [...H.robots, ...H.gardeners, H.roomba].map(a => {
    const r = a === H.roomba ? 0.55 : a.key === 'fig' ? 0.55 : a.key === 'barty' ? 0.7 : 0.85;
    const box = { x0: 0, x1: 0, y0: -100, y1: -99, z0: 0, z1: 0, staff: true };
    ctx.colliders.push(box);
    return { a, r, box, soft: { x: 0, z: 0, r: a === H.roomba ? 1.9 : 2.5, y0: -100, y1: -99, off: true, who: a } };
  });
  let softOn = null;
  function bodiesUpdate() {
    const w = ctx.walker;
    if (w?.bodies && softOn !== w) { softOn = w; for (const b of bodies) if (!w.bodies.includes(b.soft)) w.bodies.push(b.soft); }
    for (const { a, r, box, soft } of bodies) {
      const m = a.m, y = m.y;
      if (a.taskName === 'demo' && !demo) { box.y0 = -100; box.y1 = -99; soft.off = true; continue; }
      box.x0 = m.x - r; box.x1 = m.x + r; box.z0 = m.z - r; box.z1 = m.z + r;
      if (a === H.roomba) { box.y0 = y; box.y1 = y + 1.6; } else { box.y0 = y + 0.6; box.y1 = y + a.spec.hover + 0.8; }
      soft.x = m.x; soft.z = m.z; soft.y0 = box.y0; soft.y1 = box.y1; soft.off = false;
    }
  }

  // ---- The visitor ------------------------------------------------------------------------------
  const dir = new THREE.Vector3(), to = new THREE.Vector3();
  let poiTimer = 0;
  const poiPts = POIS.map(p => ({ p, x: wx(p.at[0]), y: p.h, z: wz(p.at[1]), f: p.floor }));
  const mine = new Set([...H.robots, ...H.gardeners, H.roomba].map(a => a.inter));
  function watchVisitor() {
    const v = H.visitor, w = ctx.walker;
    const present = !!w && (ctx.mode === 'walk' || ctx.forcePresent);
    if (present && !v.present) v.since = H.now;
    v.present = present;
    if (!present) { v.room = null; return; }
    v.x = w.pos.x; v.y = w.pos.y; v.z = w.pos.z; v.f = nav.floorOf(w.pos.y + 0.5);
    v.fx = -Math.sin(w.yaw); v.fz = -Math.cos(w.yaw); v.seated = w.seated;
    v.pressing = w.pressing?.who ?? null; v.pressT = v.pressing ? w.pressT : 0;      // still walking into one of us, stopped short (walk.js bodies)
    // how fast, and which way, she is actually walking (smoothed; the way she faces may differ)
    { const ddx = v.x - v.px, ddz = v.z - v.pz, L = Math.hypot(ddx, ddz), sp = L > 6 ? 0 : L / Math.max(H.dt, 1e-3); v.speed = v.speed * 0.8 + sp * 0.2; if (L > 1e-4 && sp > 0.4) { v.dx = v.dx * 0.6 + (ddx / L) * 0.4; v.dz = v.dz * 0.6 + (ddz / L) * 0.4; const k = Math.hypot(v.dx, v.dz) || 1; v.dx /= k; v.dz /= k; } v.px = v.x; v.pz = v.z; }
    const room = nav.roomAt(v.x, v.y + 0.5, v.z)?.name ?? null;
    const outside = !room || /terrace|front porch/i.test(room);
    if (outside && !v.outside) v.outSince = H.now;
    v.outside = outside;
    if (room !== v.room) { v.room = room; v.roomSince = H.now; if (room) H.mem.rooms.add(room); }
    if ((poiTimer -= H.dt) > 0) return;
    poiTimer = 0.3;
    camera.getWorldDirection(dir);
    let best = null, ba = 0.2;
    for (const q of poiPts) {
      if (q.f !== v.f) continue;
      to.set(q.x - camera.position.x, q.y - camera.position.y, q.z - camera.position.z);
      const d = to.length(); if (d > 16 || d < 1) continue;
      const a = Math.acos(Math.max(-1, Math.min(1, to.dot(dir) / d)));
      if (a < ba) { const k = Math.max(0, (d - 0.8) / d); if (nav.see(v.f, camera.position.x, camera.position.z, camera.position.x + to.x * k, camera.position.z + to.z * k)) { ba = a; best = q.p; } }
    }
    if (best !== v.poi) { v.poi = best; v.poiSince = H.now; }
    let aim = null, score = 0.92;
    for (const it of ctx.interact) {
      if (!it || mine.has(it)) continue;
      to.set(it.x - camera.position.x, it.y - camera.position.y, it.z - camera.position.z);
      const d = to.length(); if (d > it.reach) continue;
      const s = to.multiplyScalar(1 / d).dot(dir) - d * 0.004;
      if (s > score) { score = s; aim = it; }
    }
    try { v.aimed = aim ? (aim.label?.() ?? null) : null; } catch { v.aimed = null; }
  }

  // ---- Keeping the plan up to date as the furniture arrives ------------------------------------
  let lastSig = '', lastSolid = -1, sigTimer = 0, parts = [];
  // now: all of it at once (the first time, behind the loading screen). Otherwise a part a frame, and the garden's plan
  // only when something solid has come or gone: drawn together they make one picture late.
  function maybeRebuild(now = false) {
    const solid = ctx.colliders.length, sig = `${solid}|${scene.children.length}`;
    if (!now && sig === lastSig) return;
    parts = [() => { nav.rebuild(group); findSpots(); }]; if (now || solid !== lastSolid) parts.push(() => { out.rebuild(); H.gspots = gardenSpots(out, ctx); }); parts.push(stepClear);
    lastSig = sig; lastSolid = solid;
    if (now) while (parts.length) parts.shift()();
  }
  // whoever the new plan leaves standing in something steps out of it
  function stepClear() {
    for (const a of [...H.robots, H.roomba]) {
      if (!nav.free(a.m.f, nav.cellOf(a.m.x, a.m.z), a.m.need, a.m.opener)) {
        const c = nav.nearest(a.m.f, a.m.x, a.m.z, a.m.need, 6, a.m.opener);
        if (c >= 0) { a.m.x = nav.cx(c); a.m.z = nav.cz(c); a.m.y = nav.floorY(a.m.f, a.m.x, a.m.z); }
      }
    }
    for (const g of H.gardeners) if (!out.freeAt(0, g.m.x, g.m.z, 1.2)) { const c = out.nearest(0, g.m.x, g.m.z, 1.2, 10); if (c >= 0) { g.m.x = out.cx(c); g.m.z = out.cz(c); } }
  }

  // ---- Bubbles on screen -------------------------------------------------------------------------
  const head = new THREE.Vector3();
  let demo = false;
  function placeBubbles() {
    const cf = camFloor(), cx = camera.position.x, cz = camera.position.z, show = ctx.mode === 'walk' || demo;
    for (const a of [...H.robots, ...H.gardeners, H.roomba]) {
      const pos = a.headPos(head);
      const vis = show && a.f === cf && Math.hypot(pos.x - cx, pos.z - cz) < 34 && (demo || (a.outdoor ? out.see(0, cx, cz, pos.x, pos.z) : nav.see(cf, cx, cz, pos.x, pos.z)));
      H.bubbles.place(a.bubble, pos, H.now, vis);
    }
  }
  H.roomba.headPos = out => out.set(H.roomba.x, H.roomba.y + 0.9, H.roomba.z);

  // ---- One step of the world --------------------------------------------------------------------
  const near = a => { const p = camera.position; return Math.abs(p.y - a.y - 3) < 9 && Math.hypot(p.x - a.x, p.z - a.z) < 70; };
  function step(dt, draw) {
    H.dt = dt; H.now += dt;
    watchVisitor();
    for (const r of H.robots) r.update(dt, H.now, draw && near(r));
    for (const g of H.gardeners) g.update(dt, H.now, draw && near(g));
    H.roomba.update(dt, H.now);
    H.dialogue.update(H.now);
    holdUpdate(); emptiesUpdate(); bodiesUpdate();
    if (H.host && ![...H.robots, ...H.gardeners].some(r => r === H.host && ['host', 'greet', 'fetch', 'deliver', 'clear'].includes(r.taskName))) H.host = null;
  }

  // ---- Demos for still pictures -------------------------------------------------------------------
  function stage(kind) {
    demo = true;
    camera.getWorldDirection(dir); const L = Math.hypot(dir.x, dir.z) || 1, ux = dir.x / L, uz = dir.z / L, rx = -uz, rz = ux;
    const f = nav.floorOf(camera.position.y - 4), F = nav.FLOORS[f], cam = camera.position;
    const at = (a, fwd, side) => { const x = cam.x + ux * fwd + rx * side, z = cam.z + uz * fwd + rz * side; a.m.place(x, z, f); a.m.y = F; a.m.yaw = Math.atan2(cam.x - x, cam.z - z); return a; };
    const hold = a => a.run('demo', (function* () { for (;;) yield; })(), false);
    for (const a of [...H.robots, ...H.gardeners, H.roomba]) { a.m.place(cam.x + 200, cam.z + 200, f); hold(a); }
    const sayR = (r, text, expr) => { r.say(text, { secs: 1e6, expr, toGuest: false }); r.expr = expr; r.exprUntil = 1e9; };
    const tray = (r, id) => { const d = [...MENU, ...GARDEN_GIFTS].find(m => m.id === id), g = H.makeDrink(d); r.drinkObj = g; r.body.slot.add(g); r.body.tray.visible = true; r.carrying = d; r.forGuest = true; };
    if (kind === 'robots') {
      const [b, m, g] = H.robots;
      at(b, 8.5, -0.3); at(m, 9.5, -3.6); at(g, 8, 3.1);
      sayR(b, 'Welcome, darling. I run this house. Madame thinks she does. Adorable.', 'sass');
      sayR(m, 'Please wipe your feet.', 'neutral'); sayR(g, 'Hiii! I do upstairs!', 'happy');
      tray(b, 'phin'); m.anim = 'dust';
    } else if (kind === 'drinks') {
      MENU.forEach((d, i) => { const g = H.makeDrink(d), k = i - (MENU.length - 1) / 2; g.position.set(cam.x + ux * 3.2 + rx * k * 0.42, cam.y - 0.75, cam.z + uz * 3.2 + rz * k * 0.42); g.scale.setScalar(1.15); if (d.id === 'phin') { g.userData.making = true; H.fill(g, 0.6, 0.3); } group.add(g); });
    } else if (kind === 'garden') {
      const [b, t] = H.gardeners;
      at(b, 8, -1.6); at(t, 9.5, 2.4); tray(b, 'lemonade');
      sayR(b, "A strawberry, love? Sun-warm. Or lemonade, I'll knock on the kitchen door.", 'happy');
      sayR(t, 'Thistle. Gardener. The other one.', 'neutral');
      t.pushing = true; t.anim = 'push'; t.update(0.016, H.now, true);
    } else if (kind === 'hands') {
      // one robot at one job, for close-ups of its hands: &who=barty|mort|fig &act=tray|offer|make|dust|picture|reach|talk [&side] [&expr=]
      const QS = new URLSearchParams(location.search), who = QS.get('who') ?? 'barty', act = QS.get('act') ?? 'tray';
      const r = H.robots.find(x => x.key === who) ?? H.robots[0];
      at(r, Number(QS.get('dist') ?? 4.6), 0); if (QS.has('side')) r.m.yaw += Math.PI / 2;
      const fx = Math.sin(r.m.yaw), fz = Math.cos(r.m.yaw), ahead = (d, y) => ({ x: r.m.x + fx * d, y: F + y, z: r.m.z + fz * d });
      const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
      const table = (p, top) => { const t = new THREE.Mesh(new THREE.BoxGeometry(1.3, top - F, 1.1), mat(0x6b4a2e)); t.position.set(p.x + fx * 0.45, (F + top) / 2, p.z + fz * 0.45); t.rotation.y = r.m.yaw; group.add(t); };
      if (act === 'tray' || act === 'offer') { tray(r, 'latte'); if (act === 'offer') { r.handing = { t0: H.now - 0.25, hold: true }; H.visitor.present = true; } }      // (held mid-hand-over)
      if (act === 'make') { tray(r, 'phin'); r.carrying = null; r.forGuest = false; r.anim = 'make'; }
      if (act === 'dust') { const p = ahead(1.35, 2.5); table(p, p.y); r.workAt = p; r.anim = 'dust'; }
      if (act === 'picture') { const p = ahead(1.75, 5.2); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.07), mat(0x8a6a3a)); fr.position.set(p.x + fx * 0.05, p.y, p.z + fz * 0.05); fr.rotation.y = r.m.yaw; group.add(fr); r.picY = p.y; r.workAt = p; r.anim = 'adjust'; }
      if (act === 'reach') { const p = ahead(1.35, 2.5); table(p, p.y); const g = H.makeDrink(MENU.find(m => m.id === 'tea')); H.fill(g, 0); g.position.set(p.x, p.y, p.z); group.add(g); r.reachTo = { x: p.x, y: p.y, z: p.z }; r.anim = 'reach'; }
      if (act === 'talk') sayR(r, QS.get('line') ?? 'Welcome, darling. Do come in.', QS.get('expr') ?? 'happy');
    } else if (kind === 'drinkdown' || kind === 'collect') {
      // a tea left on the table she is looking at (half drunk), or an empty there with Mort reaching for it
      const v = H.visitor, ahead = { x: cam.x + ux * 2.6, z: cam.z + uz * 2.6, f, fx: ux, fz: uz };
      const s = surfaceNear(ahead) ?? surfaceNear({ ...ahead, x: cam.x, z: cam.z }); if (!s) return;
      const d = MENU.find(m => m.id === (kind === 'collect' ? 'latte' : 'tea')), g = H.makeDrink(d); group.add(g);
      const full = kind === 'collect' ? 0 : 0.55; H.fill(g, full);
      g.position.set(s.x, s.y, s.z); g.rotation.set(0, 0.6, 0);
      const rec = { g, d, fill: full, empty: !full, x: s.x, y: s.y, z: s.z, f, outside: false, t: H.now }; leaveDown(rec);
      v.present = true; v.x = cam.x; v.z = cam.z; v.f = f;
      if (kind === 'collect') {
        const mo = H.robots[1];
        let c = -1; for (const [a, b] of [[-1.5, -0.3], [1.5, -0.3], [-1.9, -0.6], [1.9, -0.6], [-1.5, -1]]) { const x = s.x + rx * a + ux * b, z = s.z + rz * a + uz * b; if (nav.freeAt(f, x, z, 2, false)) { c = nav.cellOf(x, z); break; } }      // beside the glass, on her side of the table
        if (c >= 0) { mo.m.place(nav.cx(c), nav.cz(c), f); mo.m.y = F; mo.m.yaw = Math.atan2(s.x - mo.m.x, s.z - mo.m.z); }
        mo.anim = 'reach'; mo.reachTo = rec; sayR(mo, 'Rings on the wood. We have discussed this, the house and I.', 'sass');
      }
    } else if (kind === 'reggie') {
      at(H.roomba, 4.5, 0.4); H.roomba.bubble.say('*beep boop*', 1e6, H.now);
    } else if (kind === 'treat') {
      // mid-treat: crumbs on the floor in front of her, half of them gone, Reginald on them
      const rb = H.roomba, v = H.visitor; v.x = cam.x; v.z = cam.z; v.fx = ux; v.fz = uz;
      const sp = rb.crumbSpot() ?? { x: cam.x + ux * 3, z: cam.z + uz * 3 }, cx = sp.x, cz = sp.z;      // (on clear floor, as in the real thing)
      rb.scatter(cx, cz); for (let i = 0; i < 4; i++) rb.eat(i);
      rb.m.place(cx + rx * 0.75 + ux * 0.2, cz + rz * 0.75 + uz * 0.2, f); rb.m.yaw = Math.atan2(cx - rb.m.x, cz - rb.m.z); rb.mode = 'treat';
      rb.bubble.say('*ecstatic hoovering*', 1e6, H.now);
    } else {
      const [b] = H.robots;
      at(b, 6.5, 0.8); tray(b, 'latte');
      sayR(b, 'One latte, darling. With a little heart on top. Take it before I get attached.', 'happy');
      H.visitor.present = true; H.talk.open(b, b.dialogue());
    }
  }

  // ---- Running ------------------------------------------------------------------------------------
  let started = false, planned = false, since = 0;
  if (!headless) prepareWith(() => () => { planned = true; maybeRebuild(true); });      // (behind the loading screen, once all the furniture stands)
  const wantDemo = Q.get('staffdemo'), fastForward = Number(Q.get('stafftime') ?? 0);
  function tick(t, dt) {
    since += dt; sigTimer -= dt;
    if (parts.length) parts.shift()(); else if (sigTimer <= 0) { sigTimer = 1.5; maybeRebuild(); }
    if (!started && (typeof window === 'undefined' || window.__ready || since > 14 || headless)) {
      started = true; if (!planned) maybeRebuild(true);
      if (fastForward > 0) { const n = Math.ceil(fastForward * 15); for (let i = 0; i < n; i++) step(1 / 15, false); }
      if (wantDemo) stage(wantDemo);
    }
    if (demo) { H.dt = Math.min(dt, 0.05); for (const r of [...H.robots, ...H.gardeners]) r.update(H.dt, H.now += H.dt, true); H.roomba.update(H.dt, H.now); placeBubbles(); return; }
    step(Math.min(dt, 0.05), !headless);
    if (!headless) placeBubbles();
  }
  if (!headless) ctx.animated.push(tick);

  ctx.household = H;                    // for the catalogue's porter (catalogue/delivery.js): the visitor, the bubbles, the list of empties
  const api = {
    H, nav, step: (dt = 1 / 30) => tick(H.now, dt), rebuild: () => maybeRebuild(true), stage,
    // For the logic test: is anybody inside a wall or a piece of furniture?
    check() {
      const bad = [];
      for (const g of H.gardeners) {
        const x = g.m.x, z = g.m.z, hit = ctx.colliders.find(c => !c.off && !c.staff && c.y0 < 2.5 && c.y1 > 0.4 && x > c.x0 + 0.02 && x < c.x1 - 0.02 && z > c.z0 + 0.02 && z < c.z1 - 0.02);
        if (hit) bad.push({ who: g.name, x, z, f: 0, task: g.taskName, box: hit });
        else if (!out.freeAt(0, x, z, 0.01)) bad.push({ who: g.name, x, z, f: 0, task: g.taskName + ' (in a bed, the pond or off the plan)', box: { x0: x, x1: x, z0: z, z1: z, y0: 0, y1: 0 } });
      }
      for (const a of [...H.robots, H.roomba]) {
        if (a.taskName === 'demo') continue;
        const F = nav.FLOORS[a.m.f], x = a.m.x, z = a.m.z;
        const hit = ctx.colliders.find(c => !c.off && !c.staff && c.y0 < F + 4.6 && c.y1 > F + 0.15 && x > c.x0 + 0.02 && x < c.x1 - 0.02 && z > c.z0 + 0.02 && z < c.z1 - 0.02);
        if (hit) bad.push({ who: a.name, x, z, f: a.m.f, task: a.taskName, box: hit });
      }
      return bad;
    },
    cost() {
      let calls = 0, tris = 0;
      group.traverseVisible(o => { if (!o.isMesh) return; calls++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; });
      return { calls, tris: Math.round(tris) };
    },
    status: () => [...H.robots, ...H.gardeners, H.roomba].map(a => ({ who: a.name, x: +a.x.toFixed(1), z: +a.z.toFixed(1), f: a.f, task: a.taskName, room: a.outdoor ? 'garden' : nav.roomAt(a.x, nav.FLOORS[a.f] + 1, a.z)?.name ?? '-', carrying: a.carrying?.name ?? '' })),
  };
  if (typeof window !== 'undefined') window.__staff = api;
  return api;
}
