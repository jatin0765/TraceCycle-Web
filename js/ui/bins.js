/* "Which bin?" animation: four bins in the colours of the four streams; the right lid opens
   and the item drops in. Used after the AI or guided check, and when a type is chosen. */

const BINS = [["wet", "#1F7A3D"], ["dry", "#1D5FA8"], ["sanitary", "#B42318"], ["special", "#2B2B2B"]];
const MATERIAL_ICON = { pet: "bottle", other_plastic: "bag", paper: "box", metal: "can", glass: "jar", organic: "leaf", sanitary: "sanitary", special: "battery" };

function binGuide(material, contamination = "low", key = "") {
  const stream = STREAM[material];
  if (!stream) return "";
  const target = BINS.findIndex(([s]) => s === stream);
  const colour = BINS[target][1];
  return `<div class="bin-guide" data-k="${esc(key)}">
    <div class="bin-stage" style="--target:${target}" role="img" aria-label="${esc(t("bin.put", { bin: t("bin.colour." + stream), s: t("s." + stream) }))}">
      <span class="bin-item" aria-hidden="true" style="color:${colour}">${icon(MATERIAL_ICON[material] || "box", 34)}</span>
      ${BINS.map(([s, c]) => `
        <div class="bin ${s === stream ? "is-target" : ""}" style="--c:${c}" aria-hidden="true">
          <span class="lid"></span>
          <span class="can"><span class="bin-label">${esc(t("s." + s))}</span></span>
        </div>`).join("")}
    </div>
    <p class="bin-caption"><span class="bin-dot" style="background:${colour}"></span>
      <b>${esc(t("bin.put", { bin: t("bin.colour." + stream), s: t("s." + stream) }))}</b>
      ${contamination && contamination !== "low" ? `<span class="small soft">${esc(t("bin.cleanFirst"))}</span>` : ""}
      <button type="button" class="link-btn small" data-act="replayBin">${esc(t("bin.again"))}</button></p>
  </div>`;
}
