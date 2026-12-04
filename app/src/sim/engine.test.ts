/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { newGame, nationalHadata, tick } from './engine.ts';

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
