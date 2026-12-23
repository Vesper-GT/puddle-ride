'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const build = require('../build.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('offline build includes licenses and only inline scripts and assets', () => {
  const html = build();
  assert.ok(html === read('奶蛙兜风记.html'), 'Run node build.js before committing');
  for (const file of ['LICENSE', 'vendor/LICENSE']) {
    assert.ok(html.includes(read(file).replace(/\r\n?/g, '\n').trim()));
  }
  assert.doesNotMatch(html, /<!--CODE-->|\/\*STYLE\*\/|<(script|img|link|audio|video)\b[^>]+\b(?:src|href)\s*=|@import\s|url\(\s*["']?https?:/i);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 12);
  for (const script of scripts) new vm.Script(script[1]);
});

function loadRide() {
  const ctx = vm.createContext({ console });
  ctx.window = ctx;
  for (const file of ['vendor/three.min.js', 'src/base.js', 'src/bike.js', 'src/duck.js', 'src/ride.js']) {
    vm.runInContext(read(file), ctx, { filename: file });
  }
  return ctx;
}

test('one pedal turn spans two wheel rotations and a hop ends on the ground', () => {
  const { R } = loadRide();
  const frame = air => R.motion(0, 4 * Math.PI * .327, 3, 0, 0, 0, 0, 3, air);
  assert.ok(Math.abs(frame(0).phase - 2 * Math.PI) < 1e-10);
  assert.equal(frame(-1).lift, 0);
  assert.equal(frame(.607 / 2).lift, .449);
  assert.equal(frame(.607).lift, 0);
  assert.equal(frame(2).lift, 0);
});

test('each bell is followed by the duck and the rider in order', () => {
  const { R } = loadRide();
  const bells = R.events.filter(e => e.kind === 'bell');
  assert.equal(bells.length, 3);
  for (const bell of bells) {
    const reply = R.events.filter(e => e.t >= bell.t && e.t < bell.t + 1);
    assert.equal(reply.map(e => e.kind).join(','), 'bell,quack,laugh');
    assert.equal(reply[1].t, bell.t + .45);
    assert.equal(reply[2].t, bell.t + .88);
  }
});

test('all camera cuts, bike chain and passenger stay finite along the 24 s ride', () => {
  const ctx = loadRide();
  const { R } = ctx;
  assert.equal(R.cameras.length, 5);
  const parts = [ctx.makeBike(), ctx.makeDuck()];
  let lastDistance = 0;
  R.world = { render(state, view) {
    assert.ok(state.distance > lastDistance);
    lastDistance = state.distance;
    assert.ok(Object.values(state).every(Number.isFinite));
    assert.ok(Object.values(view).every(Number.isFinite));
    for (const part of parts) {
      part.update(state);
      part.root.updateMatrixWorld(true);
      part.root.traverse(obj => {
        assert.ok(obj.matrixWorld.elements.every(Number.isFinite));
        if (obj.isInstancedMesh) assert.ok(obj.instanceMatrix.array.every(Number.isFinite));
      });
    }
  }};
  for (let i = 0; i <= 240; i++) R.movie(i / 10);
  assert.ok(lastDistance > 100);
});
