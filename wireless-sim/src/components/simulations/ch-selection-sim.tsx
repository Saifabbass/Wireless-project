"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

function DecoPathsSmall({ hue = 200 }: { hue?: number }) {
  const paths = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    d: `M-${150 - i * 6} -${70 + i * 4}C-${150 - i * 6} -${70 + i * 4} -${120 - i * 6} ${90 - i * 4} ${60 - i * 6} ${140 - i * 4}C${240 - i * 6} ${190 - i * 4} ${280 - i * 6} ${300 - i * 4} ${280 - i * 6} ${300 - i * 4}`,
    width: 0.3 + i * 0.03,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <svg className="w-full h-full" viewBox="0 0 300 160" fill="none" preserveAspectRatio="none">
        <title>Paths</title>
        {paths.map((p) => (
          <motion.path key={p.id} d={p.d} stroke={`hsl(${hue}, 70%, 60%)`} strokeWidth={p.width}
            strokeOpacity={0.04 + p.id * 0.012}
            initial={{ pathLength: 0.3, opacity: 0.3 }}
            animate={{ pathLength: 1, opacity: [0.15, 0.4, 0.15], pathOffset: [0, 1, 0] }}
            transition={{ duration: 20 + ((p.id * 37) % 100) / 10, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </svg>
    </div>
  );
}

function setAllAlpha(ns: { alpha: number }[], a: number) { for (const n of ns) n.alpha = a; }

interface SimNode {
  x: number; y: number; energy: number; maxEnergy: number; cr: number;
  isCH: boolean; isCandidate: boolean; cluster: number; alpha: number;
}

interface ClusterInfo { ch: SimNode; radius: number; members: SimNode[]; }

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

const PHASE_LABELS = [
  { n: 1, label: "Welcome" },
  { n: 2, label: "Distance" },
  { n: 3, label: "Comp. CR" },
  { n: 4, label: "Report" },
  { n: 5, label: "Select CHs" },
  { n: 6, label: "Broadcast" },
  { n: 7, label: "Join CH" },
];

const W = 960, H = 440;
const BS = { x: W / 2, y: 30 };

export function CHSelectionSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phaseText, setPhaseText] = useState("Press Start to begin the CH election process");
  const [stepInfo, setStepInfo] = useState("Step-by-step visualization of the IMIMO-5G BEE CH election algorithm");
  const [stats, setStats] = useState({ total: 200, clusters: "—", avgEnergy: "—", phase: "Idle" });
  const [activePhase, setActivePhase] = useState(0);
  const [done, setDone] = useState(false);
  const nodesRef = useRef<SimNode[]>([]);
  const clustersRef = useRef<ClusterInfo[]>([]);

  // Animated overlay refs — updated per-frame so drawCanvas can read them without stale closures
  const showCRRef = useRef(false);         // phase 3: dashed CR circles
  const showRegionsRef = useRef(false);    // phase 6+: coloured cluster regions
  const distLinesRef = useRef<SimNode[]>([]); // phase 2: node→BS measurement lines
  const reportLinesRef = useRef<SimNode[]>([]); // phase 4: node→BS report lines

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const nodes = nodesRef.current;
    const clusters = clustersRef.current;

    ctx.clearRect(0, 0, W, H);

    // --- Phase 3: CR circles (sample every 10th node to avoid clutter) ---
    if (showCRRef.current) {
      nodes.filter((_, i) => i % 10 === 0).forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.cr, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(240,136,62,0.2)";
        ctx.lineWidth = 0.5;
        ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    // --- Phase 6+: Cluster territory regions ---
    if (showRegionsRef.current) {
      clusters.forEach((cl, ci) => {
        ctx.beginPath();
        ctx.arc(cl.ch.x, cl.ch.y, cl.radius || 60, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${ci * 60 + 200},60%,50%,0.06)`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${ci * 60 + 200},60%,50%,0.2)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    // --- Phase 2: node→BS distance measurement lines ---
    distLinesRef.current.forEach((n, j) => {
      const opacity = Math.max(0.04, 0.18 - j * 0.0006);
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(BS.x, BS.y);
      ctx.strokeStyle = `rgba(247,120,186,${opacity})`;
      ctx.lineWidth = 0.3;
      ctx.stroke();
    });

    // --- Phase 4: node→BS report lines ---
    reportLinesRef.current.forEach((n) => {
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(BS.x, BS.y);
      ctx.strokeStyle = "rgba(247,120,186,0.22)";
      ctx.lineWidth = 0.4;
      ctx.stroke();
    });

    // --- Phase 7: member→CH lines (thickness ∝ TX power) ---
    nodes.forEach((n) => {
      if (n.cluster >= 0 && clusters[n.cluster]) {
        const ch = clusters[n.cluster].ch;
        const thickness = Math.max(0.2, 1.5 - dist(n, ch) / 150);
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(ch.x, ch.y);
        ctx.strokeStyle = "rgba(88,166,255,0.12)";
        ctx.lineWidth = thickness;
        ctx.stroke();
      }
    });

    // --- CH → BS dashed lines ---
    clusters.forEach((cl) => {
      if (cl.ch.isCH) {
        ctx.beginPath();
        ctx.moveTo(cl.ch.x, cl.ch.y);
        ctx.lineTo(BS.x, BS.y);
        ctx.strokeStyle = "rgba(63,185,80,0.35)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    // --- Nodes ---
    nodes.forEach((n) => {
      const r = n.isCH ? 7 : n.isCandidate ? 5 : 3;
      const c = n.isCH ? "#3fb950" : n.isCandidate ? "#f0883e" : "#484f58";
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.globalAlpha = n.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
      if (n.isCandidate && !n.isCH) {
        ctx.strokeStyle = "#f0883e";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // --- Base station ---
    ctx.beginPath();
    ctx.arc(BS.x, BS.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#f778ba";
    ctx.fill();
  }, []);

  const init = useCallback(() => {
    nodesRef.current = [];
    clustersRef.current = [];
    showCRRef.current = false;
    showRegionsRef.current = false;
    distLinesRef.current = [];
    reportLinesRef.current = [];
    setActivePhase(0);
    setDone(false);
    for (let i = 0; i < 200; i++) {
      nodesRef.current.push({
        x: 40 + Math.random() * (W - 80),
        y: 80 + Math.random() * (H - 120),
        energy: 0.5 + Math.random() * 1.5,
        maxEnergy: 2, cr: 0,
        isCH: false, isCandidate: false, cluster: -1, alpha: 1,
      });
    }
    setStats({ total: 200, clusters: "—", avgEnergy: "—", phase: "Idle" });
    setPhaseText("Press Start to begin the CH election process");
    setStepInfo("Step-by-step visualization of the IMIMO-5G BEE CH election algorithm");
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => { const t = setTimeout(init, 0); return () => clearTimeout(t); }, [init]);

  const runPhase = useCallback(async (phase: number) => {
    const nodes = nodesRef.current;
    const tick = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    // Phase 1: BS broadcasts WELCOME — nodes light up
    if (phase === 1) {
      setPhaseText("Phase 1 — BS broadcasts WELCOME message to all nodes");
      setStepInfo("Nodes power up their receivers and register the broadcast signal from the Base Station.");
      setStats((s) => ({ ...s, phase: "1 / 7" }));
      setAllAlpha(nodes, 0.15);
      drawCanvas();
      for (let i = 0; i < nodes.length; i += 5) {
        for (let j = i; j < Math.min(i + 5, nodes.length); j++) nodes[j].alpha = 1;
        drawCanvas();
        await tick(12);
      }
    }

    // Phase 2: Nodes calculate distance to BS
    if (phase === 2) {
      setPhaseText("Phase 2 — Each node calculates its distance to BS based on signal strength");
      setStepInfo("RSS-based ranging: d(node, BS). Lines show the measurement signals propagating toward BS.");
      setStats((s) => ({ ...s, phase: "2 / 7" }));
      for (let i = 0; i < nodes.length; i += 10) {
        distLinesRef.current = nodes.slice(0, i + 10);
        drawCanvas();
        await tick(15);
      }
      await tick(500);
      distLinesRef.current = [];
      drawCanvas();
    }

    // Phase 3: Compute CR
    if (phase === 3) {
      setPhaseText("Phase 3 — Each node computes its Competition Radius (CR)");
      setStepInfo("MORE energy → LARGER CR → single-hop CH eligibility.  LESS energy → SMALLER CR → multi-hop relay.");
      setStats((s) => ({ ...s, phase: "3 / 7" }));
      const dists = nodes.map((n) => dist(n, BS));
      const pmax = Math.max(...dists), pmin = Math.min(...dists);
      nodes.forEach((n, i) => {
        n.cr = Math.max((1 - (pmax - dists[i]) / (pmax - pmin) - (1 - n.energy / n.maxEnergy)) * 80, 15);
      });
      const avgE = nodes.reduce((s, n) => s + n.energy, 0) / nodes.length;
      setStats((s) => ({ ...s, avgEnergy: avgE.toFixed(2) + " J" }));
      showCRRef.current = true;
      drawCanvas();
    }

    // Phase 4: Nodes report to BS
    if (phase === 4) {
      setPhaseText("Phase 4 — Nodes transmit residual energy + CR + node ID → BS");
      setStepInfo("BS collects all reports to build the global network state table for CH selection.");
      setStats((s) => ({ ...s, phase: "4 / 7" }));
      showCRRef.current = false; // hide CR circles while reporting
      for (let i = 0; i < nodes.length; i += 8) {
        reportLinesRef.current = nodes.slice(0, i + 8);
        drawCanvas();
        await tick(18);
      }
      await tick(400);
      reportLinesRef.current = [];
      drawCanvas();
    }

    // Phase 5: BS selects CHs
    if (phase === 5) {
      setPhaseText("Phase 5 — BS selects CHs: highest-energy node in each CR radius wins");
      setStepInfo("Candidates (orange) surface first. BS then elects final CHs (green) ensuring minimum spacing.");
      setStats((s) => ({ ...s, phase: "5 / 7" }));
      // First show all candidates
      nodes.forEach((n) => {
        const neighbors = nodes.filter((m) => m !== n && dist(n, m) < n.cr);
        if (neighbors.every((m) => n.energy >= m.energy)) n.isCandidate = true;
      });
      drawCanvas();
      await tick(700);
      // Then elect CHs one by one
      const candidates = nodes.filter((n) => n.isCandidate).sort((a, b) => b.energy - a.energy);
      const selectedCHs: SimNode[] = [];
      for (const c of candidates) {
        if (selectedCHs.every((s) => dist(c, s) > 50)) {
          c.isCH = true;
          selectedCHs.push(c);
          clustersRef.current.push({ ch: c, radius: c.cr, members: [] });
          drawCanvas();
          await tick(80);
        }
      }
      setStats((s) => ({ ...s, clusters: String(clustersRef.current.length) }));
    }

    // Phase 6: BS broadcasts cluster assignment matrix
    if (phase === 6) {
      setPhaseText("Phase 6 — BS builds cluster assignment matrix p(k,ab) and broadcasts it to all nodes");
      setStepInfo("n×n matrix: p(k,ab) = distance between nodes a and b, labelled with CH ID k. Coloured regions show territories.");
      setStats((s) => ({ ...s, phase: "6 / 7" }));
      showRegionsRef.current = true;
      drawCanvas();
    }

    // Phase 7: Sensors join CH and adjust TX power
    if (phase === 7) {
      setPhaseText("Phase 7 — Each sensor reads the matrix, identifies its CH, adjusts transmission power");
      setStepInfo("Nodes join their nearest CH. Line thickness ∝ TX power — thicker line = farther node = higher power.");
      setStats((s) => ({ ...s, phase: "7 / 7" }));
      nodes.forEach((n) => {
        if (n.isCH) return;
        let best = -1, bd = Infinity;
        clustersRef.current.forEach((cl, ci) => {
          const d = dist(n, cl.ch);
          if (d < bd) { bd = d; best = ci; }
        });
        n.cluster = best;
        if (best >= 0) clustersRef.current[best].members.push(n);
      });
      drawCanvas();
      const candidateCount = nodes.filter((n) => n.isCandidate).length;
      setStepInfo(`${clustersRef.current.length} CHs elected from ${candidateCount} candidates. Cluster formation complete.`);
      setDone(true);
    }
  }, [drawCanvas]);

  const handleNext = useCallback(async () => {
    if (done) return;
    const next = activePhase + 1;
    if (next > 7) return;
    setActivePhase(next);
    await runPhase(next);
  }, [activePhase, done, runPhase]);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start overflow-hidden bg-white dark:bg-neutral-950 py-12 px-4">
      <DecoPathsSmall hue={35} />
      <div className="absolute inset-0 pointer-events-none scale-x-[-1]"><DecoPathsSmall hue={140} /></div>

      {/* Title */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="relative z-10 mb-8 text-center">
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tighter">
          {"Cluster Head Selection".split(" ").map((word, wi) => (
            <span key={wi} className="inline-block mr-4 last:mr-0">
              {word.split("").map((letter, li) => (
                <motion.span key={`${wi}-${li}`}
                  initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: wi * 0.1 + li * 0.03, type: "spring", stiffness: 150, damping: 25 }}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-700/80 dark:from-white dark:to-white/80"
                >{letter}</motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="mt-4 text-neutral-500 dark:text-neutral-400 text-lg max-w-2xl mx-auto"
        >
          All 7 phases of the IMIMO-5G BEE CH election — advance manually at your own pace
        </motion.p>
      </motion.div>

      {/* Phase progress — 7 steps, smaller dots to fit */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
        className="relative z-10 w-full max-w-3xl mb-6"
      >
        <div className="flex items-center justify-between">
          {PHASE_LABELS.map((step, i) => (
            <div key={step.n} className="flex items-center flex-1">
              <div className={`flex flex-col items-center gap-1 flex-1 transition-all duration-500 ${activePhase >= step.n ? "opacity-100" : "opacity-30"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all duration-500 ${
                  activePhase >= step.n
                    ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                    : "bg-white/5 border-white/10 text-neutral-500"
                }`}>
                  {step.n}
                </div>
                <span className="text-[9px] text-neutral-500 dark:text-neutral-400 text-center leading-tight px-0.5">{step.label}</span>
              </div>
              {i < PHASE_LABELS.length - 1 && (
                <div className={`h-px flex-1 mx-0.5 transition-all duration-500 ${activePhase > step.n ? "bg-amber-500/40" : "bg-white/10"}`} />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
        className="relative z-10 w-full max-w-4xl mb-4"
      >
        <p className="text-amber-400 font-semibold text-sm mb-4 text-center min-h-[1.5rem]">{phaseText}</p>
        <div className="flex items-center justify-center gap-3 mb-2">
          {!done && (
            <div className="inline-block group relative bg-gradient-to-b from-green-500/10 to-green-900/10 p-px rounded-2xl backdrop-blur-lg overflow-hidden">
              <Button onClick={handleNext} variant="ghost"
                className="rounded-[0.9rem] px-6 py-3 text-sm font-semibold backdrop-blur-md bg-black/90 hover:bg-black text-green-400 border border-green-500/20 hover:border-green-500/40 transition-all duration-300 group-hover:-translate-y-0.5"
              >
                <span className="mr-2">▶</span>
                {activePhase === 0 ? "Start" : `Next Phase (${activePhase + 1} / 7)`}
              </Button>
            </div>
          )}
          <div className="inline-block group relative bg-gradient-to-b from-red-500/10 to-red-900/10 p-px rounded-2xl backdrop-blur-lg overflow-hidden">
            <Button onClick={init} variant="ghost"
              className="rounded-[0.9rem] px-6 py-3 text-sm font-semibold backdrop-blur-md bg-black/90 hover:bg-black text-red-400 border border-red-500/20 hover:border-red-500/40 transition-all duration-300 group-hover:-translate-y-0.5"
            >
              <span className="mr-2">↻</span> Reset
            </Button>
          </div>
        </div>
        <p className="text-neutral-500 dark:text-neutral-500 text-xs text-center">{stepInfo}</p>
      </motion.div>

      {/* Legend */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
        className="relative z-10 flex flex-wrap justify-center gap-5 mb-4 text-xs text-neutral-400"
      >
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-neutral-500" /> Sensor</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Candidate</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Elected CH</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-pink-400" /> Base Station</span>
      </motion.div>

      {/* Canvas */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, duration: 0.8 }}
        className="relative z-10 w-full max-w-4xl"
      >
        <div className="relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/10 p-1">
          <DecoPathsSmall hue={35} />
          <canvas ref={canvasRef} width={W} height={H} className="w-full rounded-[1.25rem] bg-neutral-950/90" />
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}
        className="relative z-10 grid grid-cols-4 gap-3 mt-6 w-full max-w-4xl"
      >
        {[
          { label: "Total Nodes", value: stats.total },
          { label: "Clusters Formed", value: stats.clusters },
          { label: "Avg Residual Energy", value: stats.avgEnergy },
          { label: "Selection Phase", value: stats.phase },
        ].map((s) => (
          <div key={s.label} className="relative overflow-hidden backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-center">
            <div className="text-xl font-bold text-cyan-400">{s.value}</div>
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 mt-1">{s.label}</div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
