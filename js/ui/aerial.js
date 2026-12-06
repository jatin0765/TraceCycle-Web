/* Aerial view for places where real satellite tiles cannot load (offline, or inside claude.ai, which blocks
   outside images). It paints a satellite-like picture of the sample village once, in the browser:
   patchwork fields, tree cover, river, roads and rooftops, on the same roads the markers use.
   It is an illustration of a synthetic village, not a photo. Online, the real Esri satellite map is used. */

let AERIAL_URL = null;

function prepareAerial() {
  if (AERIAL_URL !== null) return AERIAL_URL;
  AERIAL_URL = "";
  try {
    const K = 2, W = 640 * K, H = 380 * K;
    const canvas = document.createElement("canvas");
    const g = canvas.getContext?.("2d");
    if (!g) return AERIAL_URL;
    canvas.width = W; canvas.height = H;
    const rand = seededRandom(11);
    const pick = (list) => list[Math.floor(rand() * list.length)];
    const rgb = ([r, gg, b], a = 1, j = 10) => `rgba(${r + (rand() - 0.5) * j | 0},${gg + (rand() - 0.5) * j | 0},${b + (rand() - 0.5) * j | 0},${a})`;

    // 1. Ground: soft, uneven grass and soil
    const small = document.createElement("canvas");
    small.width = 160; small.height = 95;
    const sg = small.getContext("2d");
    const img = sg.createImageData(160, 95);
    const ground = [[88, 106, 58], [99, 116, 63], [112, 114, 70], [82, 98, 52], [120, 120, 78]];
    for (let i = 0; i < 160 * 95; i++) {
      const c = pick(ground);
      img.data[i * 4] = c[0] + (rand() - 0.5) * 14; img.data[i * 4 + 1] = c[1] + (rand() - 0.5) * 14; img.data[i * 4 + 2] = c[2] + (rand() - 0.5) * 10; img.data[i * 4 + 3] = 255;
    }
    sg.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(small, 0, 0, W, H);

    // 2. Farm plots: tilted patches with crop rows
    const crops = [[112, 138, 60], [134, 148, 70], [156, 146, 92], [96, 126, 56], [176, 162, 104], [80, 108, 48], [142, 128, 84]];
    for (let f = 0; f < 95; f++) {
      const x = rand() * W, y = rand() * H, w = 70 + rand() * 170, h = 45 + rand() * 120, rot = (rand() - 0.5) * 0.3;
      const col = pick(crops);
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = rgb(col, 0.9); g.fillRect(-w / 2, -h / 2, w, h);
      g.strokeStyle = "rgba(30,40,20,.10)"; g.lineWidth = 1.2;
      for (let r = -h / 2 + 4; r < h / 2; r += 5 + rand() * 2) { g.beginPath(); g.moveTo(-w / 2, r); g.lineTo(w / 2, r); g.stroke(); }
      g.strokeStyle = "rgba(70,60,35,.45)"; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
      g.restore();
    }

    // 3. Trees: clusters of dark crowns with a lit side and a shadow
    for (let c = 0; c < 55; c++) {
      const cx = rand() * W, cy = rand() * H, n = 8 + rand() * 26;
      for (let i = 0; i < n; i++) {
        const x = cx + (rand() - 0.5) * 70, y = cy + (rand() - 0.5) * 50, r = 4 + rand() * 7;
        g.fillStyle = "rgba(10,20,8,.35)"; g.beginPath(); g.arc(x + 2.5, y + 2.5, r, 0, Math.PI * 2); g.fill();
        const grad = g.createRadialGradient(x - r / 3, y - r / 3, 1, x, y, r);
        grad.addColorStop(0, rgb([78, 112, 52], 1, 16)); grad.addColorStop(1, rgb([34, 58, 28], 1, 10));
        g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
    }

    g.save(); g.scale(K, K); g.lineCap = "round"; g.lineJoin = "round";
    const stroke = (d, width, colour) => { g.strokeStyle = colour; g.lineWidth = width; g.stroke(new Path2D(d)); };
    // 4. River with sandy banks
    const river = "M0 200 C120 180 200 225 320 195 S520 160 640 185";
    stroke(river, 24, "rgba(176,160,118,.85)");
    stroke(river, 15, "#3B5B5C");
    stroke(river, 6, "rgba(84,120,118,.8)");
    // 5. Roads: two tarred roads and three dirt lanes
    const main = ["M0 262 L640 238", "M318 0 L332 380"];
    const lanes = ["M70 0 L190 380", "M332 110 L640 80", "M0 70 L318 110"];
    lanes.forEach((d) => { stroke(d, 7, "rgba(120,100,70,.6)"); stroke(d, 5, "#B9A47A"); });
    main.forEach((d) => { stroke(d, 11, "rgba(60,58,52,.55)"); stroke(d, 8.5, "#807E76"); });
    g.setLineDash([6, 8]); main.forEach((d) => stroke(d, 0.8, "rgba(235,232,220,.7)")); g.setLineDash([]);
    g.restore();

    // 6. Houses along the roads: small rooftops with shadows
    const roofs = [[181, 101, 74], [154, 154, 148], [216, 212, 200], [111, 134, 166], [140, 90, 60], [196, 150, 96]];
    const segments = [[0, 262, 640, 238, 1], [318, 0, 332, 380, 1], [70, 0, 190, 380, 0.7], [332, 110, 640, 80, 0.7], [0, 70, 318, 110, 0.7]];
    segments.forEach(([x1, y1, x2, y2, density]) => {
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      for (let s = 0; s < len; s += 7) {
        if (rand() > 0.55 * density) continue;
        const side = rand() < 0.5 ? -1 : 1, off = 9 + rand() * 12;
        const px = (x1 + ux * s - uy * off * side) * K, py = (y1 + uy * s + ux * off * side) * K;
        const w = (6 + rand() * 7) * K, h = (5 + rand() * 6) * K, ang = Math.atan2(uy, ux);
        g.save(); g.translate(px, py); g.rotate(ang);
        g.fillStyle = "rgba(0,0,0,.38)"; g.fillRect(-w / 2 + 3, -h / 2 + 3, w, h);
        g.fillStyle = rgb(pick(roofs), 1, 14); g.fillRect(-w / 2, -h / 2, w, h);
        g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(-w / 2, -h / 2, w, h / 2);
        g.restore();
      }
    });

    // 7. Light haze, like a real aerial photo
    const haze = g.createLinearGradient(0, 0, W, H);
    haze.addColorStop(0, "rgba(255,255,240,.05)"); haze.addColorStop(1, "rgba(0,20,30,.08)");
    g.fillStyle = haze; g.fillRect(0, 0, W, H);

    AERIAL_URL = canvas.toDataURL("image/jpeg", 0.82);
    document.documentElement.style.setProperty("--aerial", `url("${AERIAL_URL}")`);
  } catch {
    AERIAL_URL = "";
  }
  return AERIAL_URL;
}
