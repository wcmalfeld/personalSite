import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { flight, project, curve, verdict } from '../js/jump.js';

const jump = { ...JSON.parse(readFileSync(new URL('../content/pages/home.json', import.meta.url))).jump };
const simple = { ...jump, gap: 30, lip: 45, zone: 10, landingSlope: 0 };

test('flight matches the textbook projectile formulas', () => {
  const f = flight(simple, 22); // 32.27 ft/s at 45 degrees
  assert.ok(Math.abs(f.distance - 32.36) < 0.02);
  assert.ok(Math.abs(f.height - f.distance / 4) < 1e-9); // true at 45 degrees
  assert.ok(Math.abs(f.height - (32.174 * f.airtime ** 2) / 8) < 1e-9); // air time alone gives height
});

test('slow is short, fast is long, and the starting speed is clean', () => {
  assert.equal(flight(simple, 18).outcome, 'short');
  assert.equal(flight(simple, 22).outcome, 'clean');
  assert.equal(flight(simple, 28).outcome, 'long');
  assert.equal(verdict(simple, flight(simple, 21)), 'Short by 1 foot.');
  assert.equal(flight(jump, jump.mph).outcome, 'clean');
});

test('the starting curve leaves the takeoff and passes through the rider', () => {
  const f = flight(jump, jump.mph);
  const { takeoff, landing, rider } = jump.photo;
  assert.deepEqual(project(jump, 0, 0), takeoff);
  const x = ((rider[0] - takeoff[0]) / (landing[0] - takeoff[0])) * jump.gap;
  const y = x * Math.tan((jump.lip * Math.PI) / 180) * (1 - x / f.distance);
  project(jump, x, y).forEach((n, i) => assert.ok(Math.abs(n - rider[i]) < 1e-6));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(curve(jump, f)));
});

test('on a sloped landing the flight ends on the slope, and a little later', () => {
  const flat = flight(simple, 24);
  const sloped = flight({ ...simple, landingSlope: 8 }, 24);
  const x = sloped.touchdown;
  const y = x * (1 - x / sloped.distance); // lip is 45 degrees
  assert.ok(Math.abs(y + (x - 30) * Math.tan((8 * Math.PI) / 180)) < 1e-9);
  assert.ok(x > flat.touchdown && sloped.airtime > flat.airtime);
  assert.equal(flight({ ...simple, landingSlope: 8 }, 18).touchdown, flight(simple, 18).touchdown);
});
