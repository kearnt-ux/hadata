/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { enact, newGame, nationalHadata, tick } from './engine.ts';

test('a new game has the five regions', () => {
  const g = newGame();
  assert.deepEqual(g.regions.map((r) => r.id), ['north', 'haifa', 'center', 'jerusalem', 'south']);
});

test('hadata grows on its own if the player does nothing', () => {
  let g = newGame();
  const start = nationalHadata(g);
  for (let i = 0; i < 100; i++) g = tick(g);
  assert.ok(nationalHadata(g) > start);
});

test('values stay between 0 and 100 even after a very long game', () => {
  let g = newGame();
  for (let i = 0; i < 20000; i++) g = tick(g);
  for (const r of g.regions) {
    for (const v of [r.hadata, r.ignorance, r.mood, ...Object.values(r.forces)]) {
      assert.ok(v >= 0 && v <= 100, `${r.id} out of range: ${v}`);
    }
  }
});

test('a strong force eventually reveals itself, with an explanation', () => {
  let g = newGame();
  for (let i = 0; i < 200; i++) g = tick(g);
  assert.ok(Object.values(g.revealed).some(Boolean));
  assert.ok(g.messages.some((m) => m.key === 'msg.forceRevealed'));
});

test('tick does not change the old state', () => {
  const g = newGame();
  const before = JSON.stringify(g);
  tick(g);
  assert.equal(JSON.stringify(g), before);
});

test('doing nothing is slow but fatal: no region falls in the first 5 minutes, one falls by 15', () => {
  let g = newGame();
  for (let i = 0; i < 500; i++) g = tick(g); // 5 min at 600 ms/day
  assert.ok(g.regions.every((r) => r.hadata < 100));
  for (let i = 0; i < 1000; i++) g = tick(g);
  assert.ok(g.regions.some((r) => r.hadata >= 100));
});

test('buying a policy costs budget/political capital and cannot be bought twice', () => {
  const g = newGame();
  const r = enact(g, 'libraries', 'south');
  assert.equal(r.error, undefined);
  assert.equal(r.state.budget, g.budget - 25);
  assert.equal(enact(r.state, 'libraries', 'south').error, 'owned');
  assert.equal(enact(r.state, 'libraries', 'north').error, undefined); // regional: each region separately
});

test('you cannot buy what you cannot afford', () => {
  const g = { ...newGame(), pc: 5 };
  assert.equal(enact(g, 'coreCurriculum', 'center').error, 'pc');
});

test('libraries lower ignorance compared with doing nothing, and say so', () => {
  let a = newGame();
  let b = enact(newGame(), 'libraries', 'south').state;
  for (let i = 0; i < 200; i++) {
    a = tick(a);
    b = tick(b);
  }
  const ign = (g: typeof a) => g.regions.find((r) => r.id === 'south')!.ignorance;
  assert.ok(ign(b) < ign(a) - 5);
  assert.ok(b.messages.some((m) => m.key === 'msg.reportIgnorance'));
});

test('restricting street stands where they dislike you backfires, with an explanation', () => {
  const g = newGame(); // Jerusalem mood is low
  const before = g.regions.find((r) => r.id === 'jerusalem')!.forces.street;
  const s = enact(g, 'restrictStands', 'jerusalem').state;
  assert.ok(s.regions.find((r) => r.id === 'jerusalem')!.forces.street > before);
  assert.equal(s.messages.at(-1)!.key, 'msg.backfireStands');
  assert.ok(s.enacted[0].backfired);
});

test('the media fund uncovers hidden forces early', () => {
  let g = enact(newGame(), 'media', 'jerusalem').state;
  for (let i = 0; i < 12; i++) g = tick(g);
  assert.ok(Object.values(g.revealed).every(Boolean));
  assert.ok(g.messages.some((m) => m.key === 'msg.mediaRevealed'));
});

test('a sensible player pushes hadata down in the regions that like them', () => {
  let g = newGame();
  for (const [p, r] of [['arts', 'center'], ['arts', 'haifa']] as const) g = enact(g, p, r).state;
  for (let i = 0; i < 500; i++) g = tick(g);
  assert.ok(g.regions.find((r) => r.id === 'center')!.hadata < 12);
});
