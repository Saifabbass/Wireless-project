const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "Zain Alameen";
pres.title = "IMIMO-5G BEE Protocol — Energy-Efficient Routing for IoT & WSN";

// ─── Design Tokens ───────────────────────────────────────────
const C = {
  navy:     "0F1B2D",
  darkBg:   "111827",
  white:    "FFFFFF",
  offWhite: "F8FAFC",
  body:     "1E293B",
  muted:    "64748B",
  accent:   "0891B2",   // teal
  accent2:  "0EA5E9",   // sky
  green:    "059669",
  red:      "DC2626",
  amber:    "D97706",
  lightBg:  "F1F5F9",
  border:   "E2E8F0",
  cardBg:   "FFFFFF",
};
const FONT = "Times New Roman";
const H1 = 24;   // heading
const H2 = 20;   // sub-heading
const BODY = 16;
const SMALL = 14;
const CAPTION = 11;

// Helper: new option objects each time (pptxgenjs mutates in-place)
const mkShadow = () => ({ type: "outer", blur: 4, offset: 2, angle: 135, color: "000000", opacity: 0.08 });

// ═══════════════════════════════════════════════════════════════
// SLIDE 1 — TITLE
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.navy };

  // Accent line
  s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 1.2, w: 0.06, h: 1.8, fill: { color: C.accent } });

  s.addText("Energy-Efficient Routing Protocol\nfor Next-Generation IoT &\nWireless Sensor Networks", {
    x: 1.1, y: 1.0, w: 7.5, h: 2.2, fontFace: FONT, fontSize: 28, color: C.white, bold: true, lineSpacingMultiple: 1.1,
  });

  s.addText("IMIMO-5G BEE Protocol", {
    x: 1.1, y: 3.3, w: 5, h: 0.5, fontFace: FONT, fontSize: H2, color: C.accent, bold: true,
  });

  s.addText("Roopali Dogra  ·  Shalli Rani  ·  Himanshi Babbar  ·  Daniel Krah", {
    x: 1.1, y: 4.1, w: 7, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted,
  });
  s.addText("Chitkara University, India  |  Tamale Technical University, Ghana\nPublished: March 2022  ·  Wireless Communications and Mobile Computing", {
    x: 1.1, y: 4.5, w: 7, h: 0.6, fontFace: FONT, fontSize: CAPTION, color: C.muted, lineSpacingMultiple: 1.3,
  });

  // Key stats row
  const stats = [
    { val: "30%", lbl: "Less Energy" },
    { val: "91%", lbl: "Better Battery" },
    { val: "5G+MIMO", lbl: "Technology" },
    { val: "NS-3", lbl: "Simulation" },
  ];
  stats.forEach((st, i) => {
    const bx = 1.1 + i * 2.1;
    s.addShape(pres.shapes.RECTANGLE, { x: bx, y: 5.05, w: 1.9, h: 0.5, fill: { color: "1A2744" }, line: { color: "2A3A5C", width: 0.5 } });
    s.addText(st.val, { x: bx, y: 4.95, w: 1.9, h: 0.35, fontFace: FONT, fontSize: 14, color: C.accent, bold: true, align: "center", valign: "middle" });
    s.addText(st.lbl, { x: bx, y: 5.25, w: 1.9, h: 0.3, fontFace: FONT, fontSize: 10, color: C.muted, align: "center", valign: "middle" });
  });
}

// ═══════════════════════════════════════════════════════════════
// HELPER: Section divider slide
// ═══════════════════════════════════════════════════════════════
function sectionSlide(number, title, subtitle) {
  const s = pres.addSlide();
  s.background = { color: C.darkBg };
  s.addText(number, { x: 0.8, y: 1.5, w: 1.2, h: 1.2, fontFace: FONT, fontSize: 48, color: C.accent, bold: true, align: "center", valign: "middle" });
  s.addShape(pres.shapes.RECTANGLE, { x: 2.2, y: 1.9, w: 0.04, h: 0.6, fill: { color: C.accent } });
  s.addText(title, { x: 2.5, y: 1.5, w: 6.5, h: 0.7, fontFace: FONT, fontSize: 30, color: C.white, bold: true, valign: "middle" });
  s.addText(subtitle, { x: 2.5, y: 2.3, w: 6.5, h: 0.6, fontFace: FONT, fontSize: BODY, color: C.muted, valign: "top" });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 2 — SECTION: INTRODUCTION
// ═══════════════════════════════════════════════════════════════
sectionSlide("01", "Introduction", "Background on IoT, WSN, and the energy challenge");

// ═══════════════════════════════════════════════════════════════
// SLIDE 3 — What Are WSNs?
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("What Are Wireless Sensor Networks?", {
    x: 0.7, y: 0.4, w: 8.5, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("The foundation of modern IoT — tiny devices that sense the world", {
    x: 0.7, y: 1.0, w: 8, h: 0.4, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  const cards = [
    { title: "What They Are", text: "Collections of tiny sensor nodes scattered across an area — they detect temperature, humidity, motion, pressure, and more." },
    { title: "How They Work", text: "Each sensor collects data and transmits it wirelessly to a Base Station (BS) — the central collection point." },
    { title: "The Catch", text: "Sensors run on small batteries that are often impossible to replace (e.g., embedded in bridges, forests, or pipes)." },
    { title: "Why They Matter", text: "WSNs form the sensing layer of IoT — connecting the physical world to the digital world (apps, dashboards)." },
  ];
  cards.forEach((c, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = 0.7 + col * 4.4;
    const cy = 1.6 + row * 1.8;
    s.addShape(pres.shapes.RECTANGLE, { x: cx, y: cy, w: 4.1, h: 1.55, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
    s.addShape(pres.shapes.RECTANGLE, { x: cx, y: cy, w: 0.06, h: 1.55, fill: { color: C.accent } });
    s.addText(c.title, { x: cx + 0.25, y: cy + 0.1, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
    s.addText(c.text, { x: cx + 0.25, y: cy + 0.5, w: 3.7, h: 0.95, fontFace: FONT, fontSize: SMALL, color: C.body, valign: "top", margin: 0 });
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 4 — The Problem
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("The Problem", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("Two fundamental flaws prevent large-scale IoT sensor deployment today", {
    x: 0.7, y: 1.0, w: 8, h: 0.4, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  // Flaw 1
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.6, w: 4.1, h: 2.0, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.6, w: 4.1, h: 0.06, fill: { color: C.red } });
  s.addText("Flaw 1: Random Access Congestion", { x: 0.9, y: 1.75, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.red, bold: true, margin: 0 });
  s.addText([
    { text: "All 200 nodes transmit directly to BS", options: { bullet: true, breakLine: true } },
    { text: "Access success probability drops dramatically", options: { bullet: true, breakLine: true } },
    { text: "Nodes near BS create a traffic hotspot", options: { bullet: true } },
  ], { x: 0.9, y: 2.25, w: 3.7, h: 1.2, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });

  // Flaw 2
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.6, w: 4.1, h: 2.0, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.6, w: 4.1, h: 0.06, fill: { color: C.amber } });
  s.addText("Flaw 2: Signaling Overhead", { x: 5.3, y: 1.75, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.amber, bold: true, margin: 0 });
  s.addText([
    { text: "Tiny 35-byte sensor readings", options: { bullet: true, breakLine: true } },
    { text: "Dwarfed by control/signaling traffic", options: { bullet: true, breakLine: true } },
    { text: "Energy wasted on overhead, not data", options: { bullet: true } },
  ], { x: 5.3, y: 2.25, w: 3.7, h: 1.2, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });

  // Motivation
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 3.9, w: 8.5, h: 1.3, fill: { color: "EFF6FF" }, line: { color: "BFDBFE", width: 0.5 } });
  s.addText("Research Motivation", { x: 0.9, y: 4.0, w: 3, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText("An energy-efficient clustering protocol is urgently needed — one that balances load, minimizes signaling, and extends network lifetime through intelligent cluster formation on 5G infrastructure.", {
    x: 0.9, y: 4.35, w: 8.1, h: 0.7, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 5 — SECTION: LITERATURE REVIEW
// ═══════════════════════════════════════════════════════════════
sectionSlide("02", "Literature Review", "Related clustering and routing mechanisms in WSN");

// ═══════════════════════════════════════════════════════════════
// SLIDE 6 — Related Mechanisms
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Related Mechanisms", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  const rows = [
    ["Protocol", "Approach", "Limitation"],
    ["LEACH\n(Heinzelman, 2000)", "Random CH rotation per round", "No energy/distance awareness;\nhotspots near BS"],
    ["HEED\n(Younis & Fahmy, 2004)", "Residual energy + node density\nfor CH probability", "High overhead from iterative\nre-election each round"],
    ["PEGASIS\n(Lindsey, 2002)", "Chain-based, nearest-neighbor\ndata forwarding", "Single chain bottleneck;\nhigh delay for distant nodes"],
    ["SEP\n(Smaragdakis, 2004)", "Heterogeneous energy levels;\nweighted CH probability", "Assumes fixed energy tiers;\nno distance optimization"],
    ["TEEN\n(Manjeshwar, 2001)", "Threshold-based reactive\ntransmission", "Only suits time-critical apps;\nno proactive scheduling"],
    ["IMIMO-5G BEE\n(Dogra, 2022)", "5G MIMO + unequal clustering\n+ QoE interface selection", "Proposed — addresses above\nlimitations"],
  ];

  const colW = [2.2, 3.2, 3.2];
  const tableOpts = {
    x: 0.7, y: 1.2, w: 8.6,
    colW: colW,
    fontFace: FONT,
    fontSize: 12,
    color: C.body,
    border: { type: "solid", pt: 0.5, color: C.border },
    rowH: [0.4, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55],
    autoPage: false,
  };

  const tableData = rows.map((row, ri) =>
    row.map((cell) => ({
      text: cell,
      options: ri === 0
        ? { bold: true, color: C.white, fill: { color: C.accent }, fontSize: 13, align: "center", valign: "middle" }
        : ri === rows.length - 1
        ? { fill: { color: "ECFDF5" }, color: C.green, bold: true, fontSize: 11, valign: "middle" }
        : { fill: { color: C.cardBg }, fontSize: 11, valign: "middle" },
    }))
  );

  s.addTable(tableData, tableOpts);

  s.addText("IMIMO-5G BEE was benchmarked against 8 baseline protocols — it outperforms all in energy consumption and network lifetime.", {
    x: 0.7, y: 5.1, w: 8.5, h: 0.35, fontFace: FONT, fontSize: CAPTION, color: C.muted, italic: true,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 7 — SECTION: WIRELESS TECHNOLOGY
// ═══════════════════════════════════════════════════════════════
sectionSlide("03", "Wireless Technology", "The technological foundation: 5G, MIMO, and IoT architecture");

// ═══════════════════════════════════════════════════════════════
// SLIDE 8 — 5G & MIMO
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("How 5G & MIMO Help", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("The technological foundation that makes this protocol possible", {
    x: 0.7, y: 1.0, w: 8, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  // 5G stats
  const fiveGStats = [
    { val: "2-20 Gb/s", lbl: "Speed" },
    { val: "0.1 ms", lbl: "Latency" },
    { val: "100%", lbl: "Coverage Goal" },
    { val: "~80%", lbl: "IoT via 3GPP" },
  ];
  fiveGStats.forEach((st, i) => {
    const bx = 0.7 + i * 2.2;
    s.addShape(pres.shapes.RECTANGLE, { x: bx, y: 1.5, w: 2.0, h: 1.1, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
    s.addText(st.val, { x: bx, y: 1.55, w: 2.0, h: 0.55, fontFace: FONT, fontSize: 20, color: C.accent, bold: true, align: "center", valign: "middle" });
    s.addText(st.lbl, { x: bx, y: 2.1, w: 2.0, h: 0.4, fontFace: FONT, fontSize: CAPTION, color: C.muted, align: "center", valign: "middle" });
  });

  // MIMO explanation
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 2.9, w: 8.5, h: 2.3, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 2.9, w: 0.06, h: 2.3, fill: { color: C.accent } });
  s.addText("What is MIMO? (Multiple-Input Multiple-Output)", {
    x: 1.0, y: 2.95, w: 8, h: 0.45, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0,
  });
  s.addText([
    { text: "Multiple antennas at both transmitter and receiver", options: { bullet: true, breakLine: true } },
    { text: "Increases data throughput without additional bandwidth", options: { bullet: true, breakLine: true } },
    { text: "Spatial multiplexing sends independent data streams simultaneously", options: { bullet: true, breakLine: true } },
    { text: "Beamforming focuses energy toward intended receiver — reduces interference", options: { bullet: true } },
  ], { x: 1.0, y: 3.45, w: 8.0, h: 1.3, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });

  s.addText("Key assumption: IMIMO-5G BEE assumes ALL sensor nodes have MIMO capability via 5G NR (New Radio) standards.", {
    x: 1.0, y: 4.75, w: 8.0, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.red, bold: true, italic: true, margin: 0,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 9 — 3-Layer Architecture
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("3-Layer IoT Architecture", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("How data flows from sensors to the cloud", {
    x: 0.7, y: 1.0, w: 8, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  const layers = [
    { n: "Layer 3", title: "Core Network", desc: "Cloud analytics, decision making, storage. Evolving packet core collects and processes all field data.", color: "7C3AED" },
    { n: "Layer 2", title: "3GPP Access Layer", desc: "Telecom infrastructure — small/medium cells provide backhaul. 5G NR base stations bridge sensors to core.", color: C.accent },
    { n: "Layer 1", title: "Sensor Field", desc: "The 'last hop' — where WSN nodes live. Clusters formed HERE. CHs collect data from members and forward upstream.", color: C.green },
  ];
  layers.forEach((l, i) => {
    const cy = 1.55 + i * 1.25;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: cy, w: 8.5, h: 1.05, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: cy, w: 0.06, h: 1.05, fill: { color: l.color } });

    s.addText(l.n, { x: 1.0, y: cy + 0.05, w: 1.3, h: 0.35, fontFace: FONT, fontSize: CAPTION, color: l.color, bold: true, margin: 0 });
    s.addText(l.title, { x: 2.3, y: cy + 0.05, w: 3, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.body, bold: true, margin: 0 });
    s.addText(l.desc, { x: 1.0, y: cy + 0.45, w: 8.0, h: 0.5, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0 });
  });

  // Arrows between layers
  s.addText("↑  Data flows upward  ↑", { x: 3.5, y: 4.85, w: 3, h: 0.35, fontFace: FONT, fontSize: CAPTION, color: C.muted, align: "center", italic: true });

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 5.0, w: 8.5, h: 0.5, fill: { color: "EFF6FF" }, line: { color: "BFDBFE", width: 0.5 } });
  s.addText("Why clustering at Layer 1?  Backhaul (L2+L3) provides connectivity — clustering makes it scalable.", {
    x: 0.9, y: 5.02, w: 8.1, h: 0.45, fontFace: FONT, fontSize: SMALL, color: C.accent, bold: true, margin: 0, valign: "middle",
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 10 — SECTION: PROTOCOL
// ═══════════════════════════════════════════════════════════════
sectionSlide("04", "Protocol Mechanism", "IMIMO-5G BEE — Intelligent MIMO-based 5G Balanced Energy-Efficient Protocol");

// ═══════════════════════════════════════════════════════════════
// SLIDE 11 — Protocol Overview (6 phases)
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("IMIMO-5G BEE Protocol — 6 Phases", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  const phases = [
    { n: "1", title: "CH Selection", desc: "Nodes compute competition radius. BS picks CHs based on energy + distance." },
    { n: "2", title: "Hybrid Cluster Build", desc: "BS uses vector projection to build multihop or single-hop chains per cluster." },
    { n: "3", title: "Data Collection", desc: "Members send data to CH. CHs aggregate, compress, forward to BS." },
    { n: "4", title: "Power Minimisation", desc: "Interfaces ranked by energy/distance. Lower-energy option chosen when QoE allows." },
    { n: "5", title: "QoE Optimisation", desc: "WiFi for video streams, Zigbee for sensor data. QoE score per CH per interface." },
    { n: "6", title: "Interface Selection", desc: "Final interface balances app needs, TX range, and distance to selected CH." },
  ];

  phases.forEach((p, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = 0.7 + col * 3.05;
    const cy = 1.2 + row * 2.0;

    s.addShape(pres.shapes.RECTANGLE, { x: cx, y: cy, w: 2.85, h: 1.75, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });

    // Phase number circle
    s.addShape(pres.shapes.OVAL, { x: cx + 0.15, y: cy + 0.15, w: 0.45, h: 0.45, fill: { color: C.accent } });
    s.addText(p.n, { x: cx + 0.15, y: cy + 0.15, w: 0.45, h: 0.45, fontFace: FONT, fontSize: BODY, color: C.white, bold: true, align: "center", valign: "middle" });

    s.addText(p.title, { x: cx + 0.7, y: cy + 0.15, w: 2.0, h: 0.4, fontFace: FONT, fontSize: SMALL, color: C.body, bold: true, margin: 0, valign: "middle" });
    s.addText(p.desc, { x: cx + 0.15, y: cy + 0.7, w: 2.55, h: 0.9, fontFace: FONT, fontSize: 12, color: C.muted, margin: 0, valign: "top" });
  });

  s.addText("Load Balancing  ·  Fault Tolerance  ·  Hybrid Topology  ·  Centralized BS-Directed  ·  QoE-Aware", {
    x: 0.7, y: 5.15, w: 8.5, h: 0.35, fontFace: FONT, fontSize: CAPTION, color: C.accent, align: "center", bold: true,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 12 — Cluster Formation
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("How Clusters Are Formed", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("K-means algorithm + energy-aware CH selection", {
    x: 0.7, y: 1.0, w: 8, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  // Left column - K-means steps
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.5, w: 4.3, h: 3.4, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addText("K-Means Cluster Formation", { x: 0.9, y: 1.55, w: 4, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText([
    { text: "BS randomly selects K initial centroids", options: { bullet: true, breakLine: true } },
    { text: "Each node assigned to nearest centroid", options: { bullet: true, breakLine: true } },
    { text: "Recalculate centroids from cluster means", options: { bullet: true, breakLine: true } },
    { text: "Repeat until convergence", options: { bullet: true, breakLine: true } },
    { text: "CH = node with max(min(Distance, Energy))", options: { bullet: true, breakLine: true } },
    { text: "Energy threshold determines CH eligibility", options: { bullet: true } },
  ], { x: 0.9, y: 2.05, w: 3.9, h: 2.6, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 6 });

  // Right column - Failsafe
  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 1.5, w: 4.0, h: 1.6, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 1.5, w: 4.0, h: 0.06, fill: { color: C.green } });
  s.addText("CH Selection Criterion", { x: 5.4, y: 1.65, w: 3.6, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText("CH = argmax{ min(Distance, Energy) }\n\nNode with the best balance of distance to BS and residual energy wins.", {
    x: 5.4, y: 2.05, w: 3.6, h: 0.9, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 3.3, w: 4.0, h: 1.6, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 3.3, w: 4.0, h: 0.06, fill: { color: C.red } });
  s.addText("Failsafe Mechanism", { x: 5.4, y: 3.45, w: 3.6, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.red, bold: true, margin: 0 });
  s.addText("If NO node exceeds the energy threshold, BS creates a data-forwarding loop — preventing silent cluster death.", {
    x: 5.4, y: 3.85, w: 3.6, h: 0.9, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 13 — Competition Radius & CH Election
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Competition Radius & CH Election", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  const steps = [
    "BS broadcasts WELCOME message to all nodes",
    "Each node computes distance to BS via signal strength",
    "Every node calculates its Competition Radius (CR)",
    "Nodes report: residual energy + CR + node ID to BS",
    "BS selects CHs — highest energy in its CR radius wins",
    "BS builds cluster assignment matrix, broadcasts to all",
    "Sensors identify their CH and adjust TX power",
  ];

  steps.forEach((step, i) => {
    const cy = 1.15 + i * 0.55;
    s.addShape(pres.shapes.OVAL, { x: 0.7, y: cy + 0.05, w: 0.35, h: 0.35, fill: { color: C.accent } });
    s.addText(String(i + 1), { x: 0.7, y: cy + 0.05, w: 0.35, h: 0.35, fontFace: FONT, fontSize: 12, color: C.white, bold: true, align: "center", valign: "middle" });
    s.addText(step, { x: 1.2, y: cy, w: 4.5, h: 0.45, fontFace: FONT, fontSize: SMALL, color: C.body, valign: "middle", margin: 0 });
  });

  // Right side - Key insight
  s.addShape(pres.shapes.RECTANGLE, { x: 5.9, y: 1.15, w: 3.4, h: 2.2, fill: { color: "EFF6FF" }, line: { color: "BFDBFE", width: 0.5 } });
  s.addText("Key Insight", { x: 6.1, y: 1.25, w: 3, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText("MORE energy → LARGER CR → single-hop\nLESS energy → SMALLER CR → multihop\n\nThis preserves low-energy nodes while leveraging high-energy ones.", {
    x: 6.1, y: 1.65, w: 3.0, h: 1.5, fontFace: FONT, fontSize: 13, color: C.body, margin: 0,
  });

  // Distance matrix
  s.addShape(pres.shapes.RECTANGLE, { x: 5.9, y: 3.6, w: 3.4, h: 1.6, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addText("Distance Matrix", { x: 6.1, y: 3.7, w: 3, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText("BS creates an n×n matrix where p(k,ab) = distance between node a and node b, tagged with CH ID k. Each sensor reads the matrix to find its CH.", {
    x: 6.1, y: 4.1, w: 3.0, h: 0.95, fontFace: FONT, fontSize: 12, color: C.body, margin: 0,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 14 — Hybrid Topology
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Single-Hop vs. Multihop: Hybrid Approach", {
    x: 0.7, y: 0.4, w: 8.5, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("IMIMO-5G BEE dynamically assigns topology per cluster", {
    x: 0.7, y: 1.0, w: 8, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  // Two side-by-side cards
  // Single-hop
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.5, w: 4.1, h: 1.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.5, w: 4.1, h: 0.06, fill: { color: C.accent } });
  s.addText("Single-Hop Topology", { x: 0.9, y: 1.65, w: 3.7, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText("Used for clusters FAR from Base Station\n• Longer chains, fewer hops\n• Higher-energy nodes handle direct TX\n• CH validates all members", {
    x: 0.9, y: 2.1, w: 3.7, h: 1.05, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  // Multihop
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.5, w: 4.1, h: 1.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.5, w: 4.1, h: 0.06, fill: { color: C.green } });
  s.addText("Multihop Topology", { x: 5.3, y: 1.65, w: 3.7, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText("Used for clusters CLOSE to Base Station\n• Shorter chains, more hops\n• Saves energy for near-BS nodes\n• Distributed validation", {
    x: 5.3, y: 2.1, w: 3.7, h: 1.05, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  // Comparison table
  const tRows = [
    ["Property", "Single-Hop", "Multihop"],
    ["Cluster location", "Far from BS", "Near the BS"],
    ["Node energy", "Higher residual", "Lower residual"],
    ["Validation", "CH validates all", "Distributed"],
    ["Chain length", "Longer", "Shorter"],
  ];
  const tData = tRows.map((row, ri) =>
    row.map((cell) => ({
      text: cell,
      options: ri === 0
        ? { bold: true, color: C.white, fill: { color: C.accent }, fontSize: 13, align: "center", valign: "middle" }
        : { fill: { color: C.cardBg }, fontSize: 13, valign: "middle", align: "center" },
    }))
  );
  s.addTable(tData, { x: 0.7, y: 3.55, w: 8.5, colW: [3, 2.75, 2.75], fontFace: FONT, border: { type: "solid", pt: 0.5, color: C.border }, autoPage: false });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 15 — QoE Interface Selection
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("QoE-Based Interface Selection", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });
  s.addText("Choosing the right radio for the right data — energy-smart, QoE-first", {
    x: 0.7, y: 1.0, w: 8, h: 0.35, fontFace: FONT, fontSize: SMALL, color: C.muted, italic: true,
  });

  // Zigbee card
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.5, w: 4.1, h: 2.0, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.5, w: 0.06, h: 2.0, fill: { color: C.green } });
  s.addText("Zigbee (Low Power)", { x: 0.95, y: 1.55, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText("Best for: sensor data (temp, humidity)\n• Short range  ·  250 kbps  ·  Minimal power\n• IEEE 802.15.4 standard\n• Chosen when QoE is satisfied at low data rate", {
    x: 0.95, y: 2.0, w: 3.7, h: 1.3, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  // WiFi card
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.5, w: 4.1, h: 2.0, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.5, w: 0.06, h: 2.0, fill: { color: C.accent2 } });
  s.addText("Direct-WiFi (High Power)", { x: 5.35, y: 1.55, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.accent2, bold: true, margin: 0 });
  s.addText("Best for: video streams & large data\n• Longer range  ·  Mbps bandwidth  ·  Higher power\n• IEEE 802.11 standard\n• Chosen when only high-BW satisfies QoE", {
    x: 5.35, y: 2.0, w: 3.7, h: 1.3, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  // Decision factors
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 3.75, w: 8.5, h: 1.5, fill: { color: "EFF6FF" }, line: { color: "BFDBFE", width: 0.5 } });
  s.addText("Three Decision Factors", { x: 0.9, y: 3.85, w: 3, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText([
    { text: "1. Application data rate requirement — does the app need Mbps or kbps?", options: { breakLine: true } },
    { text: "2. TX range of interface — can the radio reach the candidate CH?", options: { breakLine: true } },
    { text: "3. Distance to candidate CHs — closer CH = less energy per transmission", options: {} },
  ], { x: 0.9, y: 4.25, w: 8.1, h: 0.9, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 16 — Simulation Results
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Simulation Results", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  // Setup table
  const setupRows = [
    ["Parameter", "Value"],
    ["Network Coverage", "0–200 m"],
    ["Base Station", "(200, 350) m"],
    ["Nodes", "200 sensor nodes"],
    ["Initial Energy", "2 Joules per node"],
    ["Packet Size", "35 bytes"],
    ["Node-CH Distance", "55 m"],
    ["Interfaces", "Zigbee, Direct-WiFi"],
    ["Simulation Platform", "NS-3 (50 runs averaged)"],
  ];
  const setupData = setupRows.map((row, ri) =>
    row.map((cell, ci) => ({
      text: cell,
      options: ri === 0
        ? { bold: true, color: C.white, fill: { color: C.accent }, fontSize: 13, align: "center", valign: "middle" }
        : { fill: { color: ci === 0 ? "F1F5F9" : C.cardBg }, fontSize: 13, valign: "middle", bold: ci === 0 },
    }))
  );
  s.addTable(setupData, { x: 0.7, y: 1.1, w: 4.5, colW: [2.3, 2.2], fontFace: FONT, border: { type: "solid", pt: 0.5, color: C.border }, autoPage: false });

  // Key results - big numbers
  s.addShape(pres.shapes.RECTANGLE, { x: 5.5, y: 1.1, w: 3.8, h: 1.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.5, y: 1.1, w: 3.8, h: 0.06, fill: { color: C.green } });
  s.addText("30%", { x: 5.5, y: 1.25, w: 3.8, h: 0.7, fontFace: FONT, fontSize: 44, color: C.green, bold: true, align: "center", valign: "middle" });
  s.addText("Energy Reduction", { x: 5.5, y: 1.9, w: 3.8, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.body, align: "center" });
  s.addText("vs. traditional routing protocols", { x: 5.5, y: 2.25, w: 3.8, h: 0.3, fontFace: FONT, fontSize: CAPTION, color: C.muted, align: "center" });

  s.addShape(pres.shapes.RECTANGLE, { x: 5.5, y: 3.15, w: 3.8, h: 1.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.5, y: 3.15, w: 3.8, h: 0.06, fill: { color: C.accent } });
  s.addText("91%", { x: 5.5, y: 3.3, w: 3.8, h: 0.7, fontFace: FONT, fontSize: 44, color: C.accent, bold: true, align: "center", valign: "middle" });
  s.addText("Battery Life Improvement", { x: 5.5, y: 3.95, w: 3.8, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.body, align: "center" });
  s.addText("across all tested configurations", { x: 5.5, y: 4.3, w: 3.8, h: 0.3, fontFace: FONT, fontSize: CAPTION, color: C.muted, align: "center" });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 17 — Performance Comparison
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Performance Comparison", {
    x: 0.7, y: 0.3, w: 8, h: 0.5, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  const cmpRows = [
    ["Metric", "Traditional (LEACH/HEED)", "IMIMO-5G BEE"],
    ["Energy per Round", "High (direct TX to BS)", "30% lower (clustered relay)"],
    ["Network Lifetime", "Short (near-BS nodes die fast)", "91% improvement"],
    ["Coverage @1000 rds", "~10 cells", "~85 cells (8.5× more)"],
    ["Congestion at BS", "Critical (all 200 TX)", "Minimal (only CHs TX)"],
    ["CH Selection", "Random or fixed", "Energy + distance aware"],
    ["Topology", "Fixed single-hop", "Adaptive hybrid (SH + MH)"],
    ["Interface Selection", "Fixed (one radio)", "QoE-aware multi-interface"],
    ["Battery Charges/yr", "~110 (random)", "~51 (pre-installed) — 54% fewer"],
  ];
  const cmpData = cmpRows.map((row, ri) =>
    row.map((cell, ci) => ({
      text: cell,
      options: ri === 0
        ? { bold: true, color: C.white, fill: { color: C.accent }, fontSize: 11, align: "center", valign: "middle" }
        : {
            fill: { color: ci === 2 ? "ECFDF5" : C.cardBg },
            fontSize: 11,
            valign: "middle",
            bold: ci === 0,
            color: ci === 2 ? C.green : C.body,
          },
    }))
  );
  s.addTable(cmpData, {
    x: 0.5, y: 0.9, w: 9.0,
    colW: [2.2, 3.2, 3.6],
    fontFace: FONT,
    border: { type: "solid", pt: 0.5, color: C.border },
    autoPage: false,
  });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 18 — Pros and Cons
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Strengths & Limitations", {
    x: 0.7, y: 0.4, w: 8, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  // Strengths
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.1, w: 4.1, h: 4.1, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.1, w: 4.1, h: 0.06, fill: { color: C.green } });
  s.addText("Strengths (Pros)", { x: 0.9, y: 1.25, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText([
    { text: "30% energy reduction — validated across 50 runs against 8 baselines", options: { bullet: true, breakLine: true } },
    { text: "Adaptive load balancing — unequal clusters prevent BS-area hotspots", options: { bullet: true, breakLine: true } },
    { text: "91% network lifetime improvement over randomised setup", options: { bullet: true, breakLine: true } },
    { text: "Fault tolerance — greedy multihop fallback when 1/3 nodes die", options: { bullet: true, breakLine: true } },
    { text: "QoE guarantee — app-layer requirements met for data and video", options: { bullet: true, breakLine: true } },
    { text: "Scalability — hierarchical design maintains efficiency at scale", options: { bullet: true } },
  ], { x: 0.9, y: 1.7, w: 3.7, h: 3.3, fontFace: FONT, fontSize: 13, color: C.body, margin: 0, paraSpaceAfter: 6 });

  // Limitations
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.1, w: 4.1, h: 4.1, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.1, w: 4.1, h: 0.06, fill: { color: C.red } });
  s.addText("Limitations (Cons)", { x: 5.3, y: 1.25, w: 3.7, h: 0.4, fontFace: FONT, fontSize: BODY, color: C.red, bold: true, margin: 0 });
  s.addText([
    { text: "Centralised control risk — BS is single point of failure", options: { bullet: true, breakLine: true } },
    { text: "Universal MIMO assumption — impractical for legacy/cheap sensors", options: { bullet: true, breakLine: true } },
    { text: "No security mechanism — inter-cluster communication unprotected", options: { bullet: true, breakLine: true } },
    { text: "Static node assumption — unsuitable for mobile IoT", options: { bullet: true, breakLine: true } },
    { text: "GPS-free limitation — reduces CH accuracy in complex topologies", options: { bullet: true, breakLine: true } },
    { text: "Limited test scale — 200 nodes; real deployments have thousands", options: { bullet: true } },
  ], { x: 5.3, y: 1.7, w: 3.7, h: 3.3, fontFace: FONT, fontSize: 13, color: C.body, margin: 0, paraSpaceAfter: 6 });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 19 — SECTION: ENHANCEMENTS
// ═══════════════════════════════════════════════════════════════
sectionSlide("05", "Suggested Enhancements", "Two concrete research contributions that directly improve protocol performance");

// ═══════════════════════════════════════════════════════════════
// SLIDE 20 — Enhancement 1: PSO
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Enhancement 1: Adaptive PSO-Based CH Selection", {
    x: 0.7, y: 0.4, w: 9, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.15, w: 8.5, h: 3.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.15, w: 0.06, h: 3.8, fill: { color: C.accent } });

  s.addText("Particle Swarm Optimization for Multi-Objective CH Selection", {
    x: 1.0, y: 1.25, w: 8, h: 0.45, fontFace: FONT, fontSize: H2, color: C.accent, bold: true, margin: 0,
  });

  s.addText("Problem", { x: 1.0, y: 1.8, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.red, bold: true, margin: 0 });
  s.addText("Current CH selection uses fixed-weight parameters (w=1, γ=1). These weights don't adapt to changing network conditions — early rounds need different optimization than late rounds.", {
    x: 2.2, y: 1.75, w: 6.8, h: 0.6, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  s.addText("Solution", { x: 1.0, y: 2.5, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText("Replace the fixed argmax criterion with a PSO-based multi-objective optimizer that simultaneously minimizes: (a) intra-cluster distance, (b) CH-to-BS energy cost, and (c) energy variance across clusters. PSO particles represent candidate CH sets.", {
    x: 2.2, y: 2.4, w: 6.8, h: 0.8, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  s.addText("Impact", { x: 1.0, y: 3.3, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText([
    { text: "10–20% further energy balancing improvement", options: { bullet: true, breakLine: true } },
    { text: "PSO converges in <50 iterations/round (lightweight for BS)", options: { bullet: true, breakLine: true } },
    { text: "Directly addresses the fixed-parameter limitation", options: { bullet: true } },
  ], { x: 2.2, y: 3.25, w: 6.8, h: 0.9, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 21 — Enhancement 2: Co-MIMO
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("Enhancement 2: Cooperative Virtual MIMO", {
    x: 0.7, y: 0.4, w: 9, h: 0.6, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.15, w: 8.5, h: 3.8, fill: { color: C.cardBg }, shadow: mkShadow(), line: { color: C.border, width: 0.5 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 1.15, w: 0.06, h: 3.8, fill: { color: "7C3AED" } });

  s.addText("Co-MIMO for Heterogeneous Node Support", {
    x: 1.0, y: 1.25, w: 8, h: 0.45, fontFace: FONT, fontSize: H2, color: "7C3AED", bold: true, margin: 0,
  });

  s.addText("Problem", { x: 1.0, y: 1.8, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.red, bold: true, margin: 0 });
  s.addText("IMIMO-5G BEE assumes ALL nodes have MIMO capability. In practice, many IoT deployments use cheap single-antenna sensors alongside MIMO-capable ones.", {
    x: 2.2, y: 1.75, w: 6.8, h: 0.6, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  s.addText("Solution", { x: 1.0, y: 2.5, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.green, bold: true, margin: 0 });
  s.addText("Allow k=2–4 single-antenna neighbors to form a virtual MIMO array via cooperative beamforming. Each relay transmits a weighted phase-shifted copy of the signal, creating constructive interference at the receiver.", {
    x: 2.2, y: 2.4, w: 6.8, h: 0.8, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0,
  });

  s.addText("Impact", { x: 1.0, y: 3.3, w: 1.2, h: 0.35, fontFace: FONT, fontSize: BODY, color: C.accent, bold: true, margin: 0 });
  s.addText([
    { text: "Removes the universal MIMO hardware requirement", options: { bullet: true, breakLine: true } },
    { text: "Achieves ~70–85% of physical MIMO gains", options: { bullet: true, breakLine: true } },
    { text: "O(k) coordination overhead (k=2–4 relays)", options: { bullet: true, breakLine: true } },
    { text: "Enables deployment with existing single-antenna IoT hardware", options: { bullet: true } },
  ], { x: 2.2, y: 3.25, w: 6.8, h: 1.2, fontFace: FONT, fontSize: SMALL, color: C.body, margin: 0, paraSpaceAfter: 4 });
}

// ═══════════════════════════════════════════════════════════════
// SLIDE 22 — SECTION: REFERENCES
// ═══════════════════════════════════════════════════════════════
sectionSlide("06", "References", "");

// ═══════════════════════════════════════════════════════════════
// SLIDE 23 — References
// ═══════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };

  s.addText("References", {
    x: 0.7, y: 0.4, w: 8, h: 0.5, fontFace: FONT, fontSize: H1, color: C.body, bold: true,
  });

  const refs = [
    "[1]  R. Dogra, S. Rani, H. Babbar, and D. Krah, \"Energy-Efficient Routing Protocol for Next-Generation Application in the Internet of Things and Wireless Sensor Networks,\" Wireless Communications and Mobile Computing, vol. 2022, Art. ID 8006751, Mar. 2022.",
    "[2]  W. B. Heinzelman, A. P. Chandrakasan, and H. Balakrishnan, \"An Application-Specific Protocol Architecture for Wireless Microsensor Networks,\" IEEE Trans. Wireless Commun., vol. 1, no. 4, pp. 660–670, Oct. 2002.",
    "[3]  O. Younis and S. Fahmy, \"HEED: A Hybrid, Energy-Efficient, Distributed Clustering Approach for Ad Hoc Sensor Networks,\" IEEE Trans. Mobile Comput., vol. 3, no. 4, pp. 366–379, Oct. 2004.",
    "[4]  S. Lindsey and C. S. Raghavendra, \"PEGASIS: Power-Efficient Gathering in Sensor Information Systems,\" in Proc. IEEE Aerospace Conf., 2002, pp. 1125–1130.",
    "[5]  G. Smaragdakis, I. Matta, and A. Bestavros, \"SEP: A Stable Election Protocol for Clustered Heterogeneous Wireless Sensor Networks,\" in Proc. SANPA, 2004.",
    "[6]  A. Manjeshwar and D. P. Agrawal, \"TEEN: A Routing Protocol for Enhanced Efficiency in Wireless Sensor Networks,\" in Proc. IPDPS, 2001.",
    "[7]  3GPP TS 38.300 v16.7.0, \"NR; NR and NG-RAN Overall Description; Stage-2,\" Sept. 2021.",
    "[8]  J. Kennedy and R. Eberhart, \"Particle Swarm Optimization,\" in Proc. IEEE ICNN, vol. 4, 1995, pp. 1942–1948.",
  ];

  s.addText(refs.join("\n\n"), {
    x: 0.7, y: 1.0, w: 8.6, h: 4.4,
    fontFace: FONT,
    fontSize: 12,
    color: C.body,
    valign: "top",
    lineSpacingMultiple: 1.1,
  });
}

// ═══════════════════════════════════════════════════════════════
// WRITE FILE
// ═══════════════════════════════════════════════════════════════
pres.writeFile({ fileName: "C:\\Users\\abbas\\OneDrive\\Desktop\\wireless\\IMIMO_5G_BEE_Presentation.pptx" })
  .then(() => console.log("SUCCESS: Presentation saved"))
  .catch((err) => console.error("ERROR:", err));
