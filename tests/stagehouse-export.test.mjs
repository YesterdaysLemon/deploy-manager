import assert from "node:assert/strict";
import test from "node:test";
import { toStagehouseReleases, toStagehouseTopology, STAGEHOUSE_PHASES } from "../src/stagehouse-export.mjs";

test("toStagehouseTopology maps Deploy Manager services and probes into Stagehouse productions", () => {
  const out = toStagehouseTopology({
    service: { name: "deploy-manager", release: "dab7aec", status: "online" },
    apps: [{ id: "liaison", name: "Liaison", branch: "main", url: "https://liaison.alirezaafshan.com/", status: "ready" }],
    city: {
      services: [
        { appId: "liaison", hostname: "liaison.alirezaafshan.com", port: 3302, healthPath: "/healthz", status: "healthy", probe: { latencyMs: 51 } },
      ],
    },
    safeguards: ["signed webhook", "automatic rollback"],
    generatedAt: "2026-12-05T01:11:22.190Z",
  });

  assert.equal(out.schema, "stagehouse.topology.v1");
  assert.equal(out.productionsCount, 1);
  assert.equal(out.healthyCount, 1);
  assert.equal(out.productions[0].mainstagePort, 3302);
  assert.equal(out.productions[0].footlightsStatus, "healthy");
  assert.equal(out.productions[0].probeLatencyMs, 51);
});

test("toStagehouseReleases maps release phases into Brechtian stagecraft phases", () => {
  const out = toStagehouseReleases({
    lane: { busy: false, running: null, queued: [], recovering: false },
    releases: [
      { id: "job-1", appId: "liaison", sha: "87d73d0caddb5fc43d25d7e66d1fe4c5faee5215", state: "succeeded", phase: "succeeded" },
      { id: "job-2", appId: "wiki", sha: "1234567", state: "running", phase: "candidate" },
    ],
  });

  assert.equal(out.schema, "stagehouse.releases.v1");
  assert.equal(out.riggingLane.busy, false);
  assert.equal(out.placards[0].stagehousePhase, STAGEHOUSE_PHASES.succeeded);
  assert.equal(out.placards[1].stagehousePhase, "wings");
});
