// Fraud and integrity rules.
import test from "node:test";
import assert from "node:assert/strict";
import { makeBrowser } from "./harness.mjs";

const b = makeBrowser();
await b.ready();
const raju = user(2), shyam = user(3);

test("editing a saved event breaks the hash chain at that event", async () => {
  assert.ok((await verifyBag("TC-2026-0088")).ok);
  D.events["TC-2026-0088"][1].payload.weight_kg += 2.5;
  const r = await verifyBag("TC-2026-0088");
  assert.equal(r.ok, false);
  assert.equal(r.seq, 2);
});

test("a weight gap over 5% raises a flag, over 15% is high risk", async () => {
  const req = D.requests.find((r) => r.status === "scheduled" && r.collector === raju.id);
  const bg = await confirmPickup(raju, req.id, 10, undefined, undefined, req.handshake);
  await send(raju, bg.code, shyam.id);
  const flag = await receive(shyam, bg.code, 7);
  assert.equal(flag.kind, "weight_mismatch");
  assert.equal(flag.risk, "high");
});

test("scanning a bag you already hold is refused and flagged", async () => {
  const held = D.bags.find((x) => x.holder === shyam.id && x.status === "at_aggregator");
  await assert.rejects(() => receive(shyam, held.code, held.current));
  assert.equal(D.flags[0].kind, "duplicate_scan");
});

test("a pickup without the household code is flagged", async () => {
  const req = D.requests.find((r) => r.status === "scheduled" && r.collector === raju.id);
  await confirmPickup(raju, req.id, 3);
  assert.equal(D.flags[0].kind, "no_handshake");
});

test("offline actions sync once, even if replayed", async () => {
  S.user = raju;
  const req = D.requests.find((r) => r.status === "scheduled" && r.collector === raju.id);
  const item = queueAction("pickup", { reqId: req.id, weight: 4, householdCode: req.handshake });
  await syncOutbox();
  D.outbox.push({ ...item, status: "waiting" });
  const again = await syncOutbox();
  assert.equal(again.synced, 0);
  assert.equal(D.bags.filter((x) => x.req === req.id).length, 1);
});

test("roles cannot make each other's moves", async () => {
  const bag1 = D.bags.find((x) => x.holder === shyam.id && x.status === "at_aggregator");
  await assert.rejects(() => outcome(shyam, bag1.code, 1, 0, null));
});
