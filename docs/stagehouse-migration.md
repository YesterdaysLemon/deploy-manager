# Stagehouse Migration (Formerly "The Nursery")

> *"Show that you are showing."* — Bertolt Brecht

As of **4 December 2026**, Deploy Manager (`YesterdaysLemon/deploy-manager`, running on VPS `127.0.0.1:9019` behind `deploy.alirezaafshan.com`) is formally migrated into the core architecture as **The Stagehouse** (`internal/stagehouse` and `deploy/stagehouse`), retiring the forest-era "Nursery" terminology (`docs/spec/work.md` N1–N3).

## Terminology Map (Brechtian Stagecraft × Time Worms)

| Legacy Forest Term | Deploy Manager Surface | Stagehouse Term | Plain Code Identifier |
| --- | --- | --- | --- |
| The Nursery | `deploy-manager` (`127.0.0.1:9019`) | **The Stagehouse** | `stagehouse` |
| Seedling / Hardening off | Candidate container (`127.0.0.1:<spare>`) | **The Wings & Dress Rehearsal** | `candidate`, `healthPath` |
| Signed transplant | `y0-approval-gate` + exact-SHA webhook | **The Placard (*Spruchband*)** | `placard`, `approvalGate` |
| Garden bed | Production loopback container behind Caddy | **Mainstage** | `mainstage`, `publicPort` |
| Rootstock backup | Retained previous Docker image | **The Flyloft** | `rollbackImage` |
| Soil / Earthworms | Release journal + JSONL audit streams | **Strata & Time Worms** | `releaseJournal`, `timeworm` |

## Operational Invariants Preserved

1. **Single Rigging Lane:** Never restart `deploy-manager` while `/api/releases` reports `lane.busy == true`.
2. **Candid Placards (*V-Effekt*):** Animations and UI cards never invent successful work; every release state derives from a persisted exact-SHA receipt (`src/release-journal.mjs`) and loopback `/healthz` probe.
3. **Passkey Cutover Gate (`y0`):** Production cutovers (`REQUIRE_APPROVAL=yes`) open an explicit passkey ask bound to the candidate image digest before flying onto Mainstage.
4. **Grove MCP Integration:** `src/stagehouse-export.mjs` projects `/api/topology` and `/api/releases` into `stagehouse.topology.v1` and `stagehouse.releases.v1` for `grove_stagehouse_topology` and `grove_stagehouse_releases`.
