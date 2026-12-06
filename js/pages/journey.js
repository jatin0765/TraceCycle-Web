/* "Where is my waste?" for the household: every bag after pickup, on a map and as a timeline,
   from the household's own door to the collector, aggregator and recycler, until it is recycled.
   (The public passport map starts at the ward centre; this private view can show the real door.) */

// The ordered stops of one bag, including the bundle it was merged into.
function bagJourney(b) {
  const req = D.requests.find((r) => r.id === b.req);
  const chain = [b];
  let x = b;
  while (x.parent) { x = bag(x.parent); chain.push(x); }
  const top = chain[chain.length - 1];
  const stops = [{ key: "home", lat: req.lat, lng: req.lng, at: req.bookedAt, label: t("jr.home"), done: true }];
  const collector = user(req.collector);
  stops.push({ key: "picked", lat: req.lat, lng: req.lng, at: b.createdAt, label: t("jr.picked", { name: shown(collector), w: kg(b.measured) }), done: true, sameSpot: true });
  chain.forEach((c) => {
    D.transfers.filter((tr) => tr.bag === c.code).sort((a, z) => a.at - z.at).forEach((tr) => {
      const to = user(tr.to);
      const role = to.role === "recycler" ? "recycler" : "aggregator";
      stops.push({ key: role, lat: to.lat, lng: to.lng, at: tr.confirmedAt || tr.at, done: tr.status === "confirmed",
        label: t(tr.status === "confirmed" ? "jr.reached" : "jr.onWay", { name: to.name }) });
    });
    if (c.parent) {
      const ev = (D.events[c.code] || []).find((e) => e.type === "merged");
      stops.push({ key: "bundle", at: ev ? +new Date(ev.at) : null, done: true, label: t("jr.bundled", { code: c.parent }), noMap: true });
    }
  });
  const out = D.outcomes.find((o) => o.bag === top.code);
  if (out) {
    const pct = Math.round(out.recovered / (out.recovered + out.rejected) * 100);
    stops.push({ key: "recycled", at: out.at, done: true, label: t("jr.recycled", { p: pct }), pct });
  }
  // Where the bag is right now
  let now = null;
  if (top.status === "picked_up") now = { ...collectorPosition(collector), label: t("jr.withCollector", { name: shown(collector) }) };
  else if (top.status === "in_transit") {
    const tr = D.transfers.find((x2) => x2.bag === top.code && x2.status === "pending");
    const from = user(tr.from);
    now = { ...(from.role === "collector" ? collectorPosition(from) : { lat: from.lat, lng: from.lng }), label: t("jr.onWay", { name: user(tr.to).name }) };
  } else if (top.status === "processed") now = null;
  else { const h = user(top.holder); now = { lat: h.lat, lng: h.lng, label: t("jr.at", { name: h.name }) }; }
  return { req, chain, top, stops, now, done: Boolean(out) };
}

const JOURNEY_STEPS = ["picked", "aggregator", "recycler", "recycled"];

function journeyCard(b) {
  const j = bagJourney(b);
  const reached = new Set(j.stops.filter((s) => s.done).map((s) => s.key));
  const mapStops = j.stops.filter((s) => !s.noMap && !s.sameSpot && s.lat != null);
  const doneStops = mapStops.filter((s) => s.done);
  const lines = [];
  if (doneStops.length > 1) lines.push({ path: doneStops, color: "#1F7A3D" });
  const pending = mapStops.find((s) => !s.done);
  if (pending && j.now) lines.push({ path: [doneStops[doneStops.length - 1], j.now, pending], color: "#5B6678", dash: true });
  else if (j.now && j.top.status === "picked_up") lines.push({ path: [doneStops[0], j.now], color: "#5B6678", dash: true });

  const points = [
    { lat: j.req.lat, lng: j.req.lng, type: "pin", tip: t("jr.home") },
    ...mapStops.slice(1).map((s, i) => ({ lat: s.lat, lng: s.lng, type: "num", text: String(i + 1), color: s.done ? "#1F7A3D" : "#E8772E", tip: s.label })),
    ...(j.now ? [{ lat: j.now.lat, lng: j.now.lng, type: "tag", icon: "truck", text: "", color: "#1A3A6B", tip: j.now.label }] : []),
  ];

  return `<article class="card pad journey ${j.done ? "is-done" : ""}">
    <div class="journey-head">
      <div><div class="muted small">${esc(t("m." + b.material))} · <span class="num">${b.code}</span></div>
        <b style="font-size:1.1rem;color:var(--heading)">${esc(j.done ? t("jr.doneTitle", { p: j.stops[j.stops.length - 1].pct }) : j.now ? j.now.label : t("jr.moving"))}</b></div>
      <button class="btn secondary sm" data-act="passport" data-code="${b.code}">${icon("route", 16)}${esc(t("nt.passport"))}</button>
    </div>
    <ol class="jr-steps">${JOURNEY_STEPS.map((k) => `<li class="${reached.has(k) ? "done" : ""}"><span class="jr-dot">${reached.has(k) ? icon("check", 14) : ""}</span><span>${esc(t("jr.step." + k))}</span></li>`).join("")}</ol>
    ${mapBlock({ label: t("jr.title"), height: 300, lines, points })}
    <ul class="jr-timeline">${j.stops.map((s) => `<li class="${s.done ? "done" : "next"}"><span class="jr-time num">${s.at ? esc(dayTime(s.at)) + " · " + esc(dayLabel(s.at)) : "–"}</span><span>${esc(s.label)}</span></li>`).join("")}</ul>
  </article>`;
}

// Household page section: bags still moving first, then the most recently recycled one.
function myWasteSection(mine) {
  const bags = mine.filter((r) => r.bag).map((r) => bag(r.bag));
  if (!bags.length) return "";
  const moving = bags.filter((b) => topOf(b).status !== "processed").sort((a, z) => z.createdAt - a.createdAt);
  const recycled = bags.filter((b) => topOf(b).status === "processed").sort((a, z) => z.createdAt - a.createdAt);
  // Bags still moving, plus the most recently recycled one (so the household sees the finished journey too).
  const show = [...moving.slice(0, 2), ...recycled.slice(0, 1)];
  return `<section style="margin-bottom:28px"><h2 style="margin-bottom:12px">${icon("route", 20)} ${esc(t("jr.title"))}</h2>
    <div class="stack">${show.map(journeyCard).join("")}</div></section>`;
}

// Big green note for bags recycled since the household last looked.
function recycledBanner() {
  const fresh = D.notes.filter((n) => n.user === S.user.id && n.kind === "processed" && !n.read);
  if (!fresh.length) return "";
  const n = fresh[0];
  return `<div class="recycled-banner" role="status">
    <span class="rb-icon">${icon("check", 26)}</span>
    <div class="grow"><b>${esc(t("jr.bannerTitle"))}</b><p>${esc(n.msg)}</p></div>
    <div class="rb-actions"><button class="btn success sm" data-act="passport" data-code="${n.code}">${esc(t("jr.seeJourney"))}</button>
      <button class="btn ghost sm" data-act="dismissRecycled">${esc(t("close"))}</button></div>
  </div>`;
}

// Phone / desktop alerts for the household (asked only when they press the button).
function alertsButton() {
  if (!("Notification" in window) || Notification.permission !== "default") return "";
  return `<button class="btn secondary sm" data-act="enableAlerts">${icon("bell", 16)}${esc(t("jr.alerts"))}</button>`;
}
