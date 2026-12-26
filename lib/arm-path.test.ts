import { test } from "node:test";
import assert from "node:assert/strict";
import { deepestSoFar, distanceAtDepth, pathData, Route, STEP, traceArm } from "./arm-path.ts";

function sampleRoute() {
  const route = new Route();
  route.add([100, 0], [300, 200]);
  route.mark("loop", 50, 400);
  route.add([300, 300], [100, 700]);
  return route;
}

test("the arm starts and ends exactly where the route does", () => {
  const { points } = traceArm(sampleRoute(), 10);
  assert.deepEqual(points[0], [100, 0]);
  const last = points[points.length - 1];
  assert.ok(Math.hypot(last[0] - 100, last[1] - 700) <= STEP);
});

test("named waypoints land near their place on the arm", () => {
  const { points, marks, length } = traceArm(sampleRoute(), 0);
  assert.ok(marks.loop > 0 && marks.loop < length);
  const [x, y] = points[Math.round(marks.loop / STEP)];
  assert.ok(Math.hypot(x - 50, y - 400) <= STEP * 2);
});

test("depth never decreases, even where the arm doubles back up", () => {
  const deepest = deepestSoFar(traceArm(sampleRoute(), 0).points);
  for (let i = 1; i < deepest.length; i++) assert.ok(deepest[i] >= deepest[i - 1]);
});

test("distanceAtDepth finds the first sample at that height", () => {
  const deepest = [0, 10, 20, 20, 30];
  assert.equal(distanceAtDepth(deepest, 20), 2 * STEP);
  assert.equal(distanceAtDepth(deepest, -5), 0);
  assert.equal(distanceAtDepth(deepest, 999), 4 * STEP);
});

test("pathData clamps to the ends of the arm", () => {
  assert.equal(pathData([[1, 2], [3, 4]], -3, 9), "M1.0 2.0L3.0 4.0");
  assert.equal(pathData([[1, 2]], 0, 0, 5), "M6.0 7.0");
});
