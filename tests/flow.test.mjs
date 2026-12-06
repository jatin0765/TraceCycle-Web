// The whole journey: booking → nearest collector in the ward → handshake pickup → aggregator → bundle → recycler.
import test from "node:test";
import assert from "node:assert/strict";
import { makeBrowser } from "./harness.mjs";

const b = makeBrowser();
await b.ready();
const sunita = user(1), raju = user(2), shyam = user(3), green = user(4);

test("booking goes to the nearest on-duty collector of the ward", () => {
  const req = book(sunita, { material: "pet", size: "M", slot: "afternoon", lat: sunita.lat, lng: sunita.lng, dispatch: true });
  assert.equal(req.status, "requested");
  assert.equal(req.dispatch.offeredTo, raju.id); // Raju serves ward 4
  assert.ok(D.notes.some((n) => n.user === raju.id && n.kind === "request" && n.req === req.id));
});

test("a declined request moves on, and nobody left means the ward collector", () => {
  const req = book(sunita, { material: "paper", size: "S", slot: "morning", lat: sunita.lat, lng: sunita.lng, dispatch: true });
  declineRequest(raju, req.id);
  assert.notEqual(req.dispatch.offeredTo, raju.id);
  const next = user(req.dispatch.offeredTo);
  declineRequest(next, req.id);
  assert.equal(req.status, "scheduled");
  assert.equal(req.collector, raju.id);
});

test("end to end, each kilo counted once", async () => {
  const before = stats().collected;
  const req = D.requests.find((r) => r.status === "requested" && r.dispatch.offeredTo === raju.id);
  acceptRequest(raju, req.id);
  await assert.rejects(() => confirmPickup(raju, req.id, 5, undefined, undefined, "0000"), /does not match/);
  const bag1 = await confirmPickup(raju, req.id, 5, undefined, undefined, req.handshake);
  await send(raju, bag1.code, shyam.id);
  assert.equal(await receive(shyam, bag1.code, 5), null);
  const pet = D.bags.filter((x) => x.holder === shyam.id && x.status === "at_aggregator" && x.material === "pet").map((x) => x.code);
  const bundle = await merge(shyam, pet);
  await send(shyam, bundle.code, green.id);
  await receive(green, bundle.code, bundle.current);
  await outcome(green, bundle.code, r1(bundle.current - 1.2), 1.2, "mixed_waste");
  MEMO.clear();
  assert.equal(r1(stats().collected - before), 5); // hand-offs and bundles add nothing
  assert.equal(topOf(bag1).status, "processed");
  assert.ok((await verifyBag(bag1.code)).ok);
});
