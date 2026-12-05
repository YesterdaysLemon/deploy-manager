// Stagehouse Export Bridge (Brechtian Epic Stagecraft × Time-Worm Migration).
// Translates Deploy Manager's topology, release receipts, and y0 passkey asks
// into canonical Stagehouse stream records consumed by Grove's Stagehouse package
// and MCP server (internal/stagehouse, internal/mcpserver).

import fs from "node:fs";
import path from "node:path";

export const STAGEHOUSE_PHASES = Object.freeze({
  queued: "callboard",
  building: "workshop",
  candidate: "wings",
  health_check: "dress_rehearsal",
  awaiting_approval: "placard_gate",
  promote: "mainstage_fly",
  verify: "footlights_check",
  succeeded: "mainstage_live",
  rolled_back: "flyloft_restored",
  interrupted: "curtain_held",
  failed: "dark_stage",
});

export function toStagehouseTopology(rawTopology = {}) {
  const service = rawTopology.service || {};
  const apps = Array.isArray(rawTopology.apps) ? rawTopology.apps : [];
  const cityServices = Array.isArray(rawTopology.city?.services) ? rawTopology.city.services : [];
  const byId = new Map(cityServices.map((s) => [s.appId || s.id, s]));

  const productions = apps.map((app) => {
    const live = byId.get(app.id) || {};
    return {
      id: app.id,
      title: app.name || app.id,
      description: app.description || "",
      repository: app.repository || null,
      branch: app.branch || "main",
      mainstageUrl: app.url || live.url || null,
      hostname: live.hostname || null,
      mainstagePort: live.port || null,
      healthPath: live.healthPath || "/healthz",
      footlightsStatus: live.status || app.status || "unknown",
      probeLatencyMs: live.probe?.latencyMs ?? null,
    };
  });

  return {
    schema: "stagehouse.topology.v1",
    formerMetaphor: "nursery (retired)",
    stagehouse: {
      name: service.name || "deploy-manager",
      repository: service.repository || "YesterdaysLemon/deploy-manager",
      release: service.release || "unknown",
      status: service.status || "unknown",
      endpoint: "http://127.0.0.1:9019",
      publicPlacard: "https://deploy.alirezaafshan.com/",
    },
    probes: rawTopology.probes || null,
    safeguards: rawTopology.safeguards || [],
    productionsCount: productions.length,
    healthyCount: productions.filter((p) => p.footlightsStatus === "healthy" || p.footlightsStatus === "ready").length,
    productions,
    generatedAt: rawTopology.generatedAt || new Date().toISOString(),
  };
}

export function toStagehouseReleases(rawReleases = {}) {
  const receipts = Array.isArray(rawReleases.releases) ? rawReleases.releases : [];
  return {
    schema: "stagehouse.releases.v1",
    riggingLane: {
      busy: Boolean(rawReleases.lane?.busy),
      running: rawReleases.lane?.running || null,
      queuedCount: Array.isArray(rawReleases.lane?.queued) ? rawReleases.lane.queued.length : (rawReleases.lane?.queued ?? 0),
      recovering: Boolean(rawReleases.lane?.recovering),
    },
    placards: receipts.map((r) => ({
      jobId: r.id || r.jobId,
      appId: r.appId || r.app,
      sha: r.sha || null,
      state: r.state || r.status || "unknown",
      stagehousePhase: STAGEHOUSE_PHASES[r.phase || r.state] || r.phase || r.state || "unknown",
      retryOf: r.retryOf || null,
      acceptedAt: r.acceptedAt || r.createdAt || null,
      finishedAt: r.finishedAt || r.endedAt || null,
    })),
  };
}

export function writeStagehouseSnapshot({ topologyPath, releasesPath, outDir }) {
  fs.mkdirSync(outDir, { recursive: true });
  const rawTopology = JSON.parse(fs.readFileSync(topologyPath, "utf8").replace(/^\uFEFF/, ""));
  const rawReleases = JSON.parse(fs.readFileSync(releasesPath, "utf8").replace(/^\uFEFF/, ""));
  const topo = toStagehouseTopology(rawTopology);
  const rel = toStagehouseReleases(rawReleases);
  fs.writeFileSync(path.join(outDir, "stagehouse-topology.json"), JSON.stringify(topo, null, 2) + "\n");
  fs.writeFileSync(path.join(outDir, "stagehouse-releases.json"), JSON.stringify(rel, null, 2) + "\n");
  return { productionsCount: topo.productionsCount, placardsCount: rel.placards.length, busy: rel.riggingLane.busy };
}
