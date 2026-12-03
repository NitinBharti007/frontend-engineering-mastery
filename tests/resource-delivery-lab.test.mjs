import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bundlePlan,
  bundleTrace,
  compressionPlan,
  compressionTrace,
  edgeTrace,
  mediaPlan,
  mediaTrace,
  priorityTrace,
  releaseTrace,
  resourceSchedule,
  scalePlan,
  scaleTrace,
  transportTrace,
} from "../src/lib/resource-delivery-lab.ts";
import { measureCompression } from "../examples/delivery/compression.mjs";

test("edge reuse avoids origin work without mixing private responses", () => {
  assert.equal(edgeTrace("fresh").at(-1).status, "Two visitors · One origin read");
  assert.ok(edgeTrace("fresh").at(-1).nodes.at(-1).lines.includes("Origin reads: 1"));
  for (const policy of ["forward", "expired", "private"]) {
    assert.ok(edgeTrace(policy).at(-1).nodes.at(-1).lines.includes("Origin reads: 2"));
  }
  assert.equal(edgeTrace("private").at(-1).status, "Private responses remain separate");
  assert.deepEqual(edgeTrace("private")[1].nodes[0].lines, ["Asha's tasks"]);
  assert.deepEqual(edgeTrace("private")[3].nodes[0].lines, ["Ravi's tasks"]);
});

test("transport models distinguish blocked delivery and independent streams", () => {
  for (const mode of ["h1", "h2"])
    assert.equal(transportTrace(mode)[3].status, "Script still waiting");
  assert.equal(transportTrace("h3")[3].status, "Independent script stream ready");
  assert.ok(
    transportTrace("h3")[3].nodes[0].lines.includes("Product image: Waiting for lost bytes"),
  );
  for (const mode of ["h1", "h2", "h3"])
    assert.equal(transportTrace(mode)[4].status, "All resources ready");
});

test("compression estimates use binary byte units and decimal link rates", () => {
  assert.equal(compressionPlan("identity").ms, 983);
  assert.equal(compressionPlan("gzip").ms, 360);
  assert.equal(compressionPlan("br").ms, 295);
  assert.equal(compressionPlan("br").saved, 70);
  for (const encoding of ["identity", "gzip", "br"])
    assert.equal(compressionTrace(encoding)[2].status, "Original content recovered");
});

test("actual compressors restore the exact public catalogue bytes", () => {
  const result = measureCompression();
  assert.ok(result.originalBytes > 0);
  assert.ok(result.gzipBytes < result.originalBytes);
  assert.ok(result.brotliBytes < result.originalBytes);
  assert.equal(result.gzipMatches, true);
  assert.equal(result.brotliMatches, true);
});

test("bundle plan distinguishes unused code from deferred code and necessary effects", () => {
  assert.equal(bundlePlan("full").initial, 176);
  assert.equal(bundlePlan("shake").initial, 142);
  const split = bundlePlan("split");
  assert.equal(split.initial, 70);
  assert.equal(split.later, 72);
  assert.equal(split.removed, 34);
  assert.equal(split.rows.filter((item) => item.id === "shared").length, 1);
  assert.equal(bundlePlan("unsafe").initial, 64);
  assert.equal(bundlePlan("unsafe").styled, false);
  assert.equal(bundleTrace("unsafe")[1].status, "Smaller but broken build");
  assert.ok(bundleTrace("split")[2].nodes[0].lines.includes("Feature assets transferred: 142 KiB"));
});

test("priority waterfall reflects optional competition and unused prefetch", () => {
  assert.equal(resourceSchedule("competing").heroReady, 280);
  assert.equal(resourceSchedule("critical").heroReady, 130);
  assert.equal(resourceSchedule("overprefetch").heroReady, 210);
  assert.equal(resourceSchedule("critical").total, 280);
  assert.equal(resourceSchedule("overprefetch").unused, 80);
  assert.equal(priorityTrace("critical")[1].status, "Main image delivered at 130 ms");
});

test("media fixture selects candidate sizes and preserves required text policy", () => {
  assert.equal(mediaPlan("original").total, 556);
  assert.equal(mediaPlan("phone1").image.width, 480);
  assert.equal(mediaPlan("phone2").image.width, 800);
  assert.equal(mediaPlan("desktop").image.width, 1600);
  assert.equal(mediaPlan("optimized").total, 110);
  assert.equal(mediaPlan("optimized").fallback, true);
  assert.equal(mediaPlan("optimized").reserved, true);
  assert.equal(mediaTrace("optimized")[1].status, "Image and font transfer: 110 KiB");
});

test("immutable asset retention preserves old-tab compatibility", () => {
  assert.equal(releaseTrace("remove")[2].status, "Old chunk request failed");
  assert.equal(releaseTrace("remove")[3].status, "Guarded reload recovered");
  assert.equal(releaseTrace("retain")[2].status, "Old tab remains compatible");
  assert.equal(releaseTrace("retain")[3].status, "Compatible release retained");
});

test("scale separates browser bytes, origin bytes and optional script transfer", () => {
  const baseline = scalePlan("no-cache");
  assert.equal(baseline.originRequests, 1000000);
  assert.equal(baseline.browserGB, 614.4);
  assert.equal(baseline.cost.toFixed(2), "4300.80");
  const cached = scalePlan("cached");
  assert.equal(cached.originRequests, 100000);
  assert.equal(cached.browserGB, 614.4);
  assert.equal(cached.originGB, 61.44);
  assert.equal(cached.cost.toFixed(2), "1536.00");
  const optimized = scalePlan("optimized");
  assert.equal(optimized.browserGB, 204.8);
  assert.equal(optimized.originGB, 20.48);
  assert.equal(optimized.cost.toFixed(2), "512.00");
  assert.equal(optimized.thirdPartyRequests, 200000);
  assert.equal(optimized.thirdPartyGB, 20.48);
  assert.equal(scaleTrace("optimized")[1].status, "Origin requests: 100,000");
});
