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
            transition={{ duration: 20 + Math.random() * 10, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </svg>
    </div>
  );
}

interface SimNode {
  x: number; y: number; energy: number; maxEnergy: number; cr: number;
  isCH: boolean; isCandidate: boolean; cluster: number; alpha: number;
}

interface ClusterInfo { ch: SimNode; radius: number; members: SimNode[]; }

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}
function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

export function CHSelectionSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phaseText, setPhaseText] = useState("Click Run Selection to begin the CH election process");
  const [stepInfo, setStepInfo] = useState("Step-by-step visualization of the IMIMO-5G BEE CH election algorithm");
  const [stats, setStats] = useState({ total: 200, clusters: "—", avgEnergy: "—", phase: "Idle" });
  const [activePhase, setActivePhase] = useState(0);
  const nodesRef = useRef<SimNode[]>([]);
  const clustersRef = useRef<ClusterInfo[]>([]);
  const runningRef = useRef(false);

  const W = 960, H = 440;
  const BS = { x: W / 2, y: 30 };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const nodes = nodesRef.current;
    const clusters = clustersRef.current;

    ctx.clearRect(0, 0, W, H);

    clusters.forEach((cl, ci) => {
      ctx.beginPath(); ctx.arc(cl.ch.x, cl.ch.y, cl.radius || 60, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${ci * 60 + 200},60%,50%,0.06)`; ctx.fill();
      ctx.strokeStyle = `hsla(${ci * 60 + 200},60%,50%,0.15)`; ctx.lineWidth = 1; ctx.stroke();
    });

    nodes.forEach((n) => {
      if (n.cluster >= 0 && clusters[n.cluster]) {
        const ch = clusters[n.cluster].ch;
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(ch.x, ch.y);
        ctx.strokeStyle = "rgba(88,166,255,0.08)"; ctx.lineWidth = 0.5; ctx.stroke();
      }
    });

    clusters.forEach((cl) => {
      if (cl.ch.isCH) {
        ctx.beginPath(); ctx.moveTo(cl.ch.x, cl.ch.y); ctx.lineTo(BS.x, BS.y);
        ctx.strokeStyle = "rgba(63,185,80,0.3)"; ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      }
    });

    nodes.forEach((n) => {
      const r = n.isCH ? 7 : n.isCandidate ? 5 : 3;
      const c = n.isCH ? "#3fb950" : n.isCandidate ? "#f0883e" : "#484f58";
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.globalAlpha = n.alpha; ctx.fill(); ctx.globalAlpha = 1;
      if (n.isCH) {
        ctx.fillStyle = "#21262d"; ctx.fillRect(n.x - 12, n.y - 14, 24, 4);
        ctx.fillStyle = "#3fb950"; ctx.fillRect(n.x - 12, n.y - 14, 24 * (n.energy / n.maxEnergy), 4);
      }
      if (n.isCandidate && !n.isCH) { ctx.strokeStyle = "#f0883e"; ctx.lineWidth = 1; ctx.stroke(); }
    });

    ctx.beginPath(); ctx.arc(BS.x, BS.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#f778ba"; ctx.fill();
  }, []);

  const init = useCallback(() => {
    nodesRef.current = []; clustersRef.current = []; runningRef.current = false; setActivePhase(0);
    for (let i = 0; i < 200; i++) {
      nodesRef.current.push({
        x: 40 + Math.random() * (W - 80), y: 80 + Math.random() * (H - 120),
        energy: 0.5 + Math.random() * 1.5, maxEnergy: 2, cr: 0,
        isCH: false, isCandidate: false, cluster: -1, alpha: 1,
      });
    }
    setStats({ total: 200, clusters: "—", avgEnergy: "—", phase: "Idle" });
    setPhaseText("Click Run Selection to begin the CH election process");
    setStepInfo("Step-by-step visualization of the IMIMO-5G BEE CH election algorithm");
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => { init(); }, [init]);

  const runSelection = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    init(); await sleep(300);
    const nodes = nodesRef.current;

    setActivePhase(1);
    setPhaseText("Phase 1: BS broadcasts WELCOME message — nodes compute distance");
    setStats((s) => ({ ...s, phase: "1 / 5" }));
    for (const n of nodes) n.alpha = 0.3;
    drawCanvas();
    for (let i = 0; i < nodes.length; i += 5) {
      for (let j = i; j < Math.min(i + 5, nodes.length); j++) nodes[j].alpha = 1;
      drawCanvas(); await sleep(15);
    }
    await sleep(600);

    setActivePhase(2);
    setPhaseText("Phase 2: Each node computes Competition Radius (CR)");
    setStats((s) => ({ ...s, phase: "2 / 5" }));
    const dists = nodes.map((n) => dist(n, BS));
    const pmax = Math.max(...dists), pmin = Math.min(...dists);
    nodes.forEach((n, i) => { n.cr = Math.max((1 - (pmax - dists[i]) / (pmax - pmin) - (1 - n.energy / n.maxEnergy)) * 80, 15); });
    const avgE = nodes.reduce((s, n) => s + n.energy, 0) / nodes.length;
    setStats((s) => ({ ...s, avgEnergy: avgE.toFixed(2) + " J" }));
    drawCanvas(); await sleep(800);

    setActivePhase(3);
    setPhaseText("Phase 3: Nodes with highest energy in CR become candidates");
    setStats((s) => ({ ...s, phase: "3 / 5" }));
    nodes.forEach((n) => {
      const neighbors = nodes.filter((m) => m !== n && dist(n, m) < n.cr);
      if (neighbors.every((m) => n.energy >= m.energy)) n.isCandidate = true;
    });
    drawCanvas(); await sleep(1000);

    setActivePhase(4);
    setPhaseText("Phase 4: BS selects final CHs — maximizing energy");
    setStats((s) => ({ ...s, phase: "4 / 5" }));
    const candidates = nodes.filter((n) => n.isCandidate).sort((a, b) => b.energy - a.energy);
    const selectedCHs: SimNode[] = [];
    for (const c of candidates) {
      if (selectedCHs.every((s) => dist(c, s) > 50)) {
        c.isCH = true; selectedCHs.push(c);
        clustersRef.current.push({ ch: c, radius: c.cr, members: [] });
        drawCanvas(); await sleep(100);
      }
    }
    setStats((s) => ({ ...s, clusters: String(clustersRef.current.length) }));
    await sleep(600);

    setActivePhase(5);
    setPhaseText("Phase 5: Each node joins nearest CH — clusters formed");
    setStats((s) => ({ ...s, phase: "5 / 5" }));
    nodes.forEach((n) => {
      if (n.isCH) return;
      let best = -1, bd = Infinity;
      clustersRef.current.forEach((cl, ci) => { const d = dist(n, cl.ch); if (d < bd) { bd = d; best = ci; } });
      n.cluster = best;
      if (best >= 0) clustersRef.current[best].members.push(n);
    });
    drawCanvas();
    setStepInfo(`${clustersRef.current.length} CHs elected from ${nodes.filter((n) => n.isCandidate).length} candidates. Unequal clusters balance energy load.`);
    runningRef.current = false;
  }, [init, drawCanvas]);

  const phaseSteps = [
    { n: 1, label: "Welcome" },
    { n: 2, label: "Compute CR" },
    { n: 3, label: "Candidates" },
    { n: 4, label: "Select CHs" },
    { n: 5, label: "Form Clusters" },
  ];

  const words = "Cluster Head Selection".split(" ");

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start overflow-hidden bg-white dark:bg-neutral-950 py-12 px-4">
      <DecoPathsSmall hue={35} />
      <div className="absolute inset-0 pointer-events-none scale-x-[-1]"><DecoPathsSmall hue={140} /></div>

      {/* Animated title */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="relative z-10 mb-8 text-center">
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tighter">
          {words.map((word, wi) => (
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
          Watch the IMIMO-5G BEE algorithm elect cluster heads in 5 phases — from broadcast to final cluster formation
        </motion.p>
      </motion.div>

      {/* Phase progress bar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
        className="relative z-10 w-full max-w-3xl mb-6"
      >
        <div className="flex items-center justify-between gap-1">
          {phaseSteps.map((step, i) => (
            <div key={step.n} className="flex items-center flex-1">
              <div className={`flex flex-col items-center gap-1 flex-1 transition-all duration-500 ${
                activePhase >= step.n ? "opacity-100" : "opacity-30"
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-500 ${
                  activePhase >= step.n
                    ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                    : "bg-white/5 border-white/10 text-neutral-500"
                }`}>
                  {step.n}
                </div>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400">{step.label}</span>
              </div>
              {i < phaseSteps.length - 1 && (
                <div className={`h-px flex-1 mx-1 transition-all duration-500 ${
                  activePhase > step.n ? "bg-amber-500/40" : "bg-white/10"
                }`} />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Phase text + controls */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
        className="relative z-10 w-full max-w-4xl mb-4"
      >
        <p className="text-amber-400 font-semibold text-sm mb-4 text-center min-h-[1.5rem]">{phaseText}</p>
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="inline-block group relative bg-gradient-to-b from-green-500/10 to-green-900/10 p-px rounded-2xl backdrop-blur-lg overflow-hidden">
            <Button onClick={runSelection} variant="ghost"
              className="rounded-[0.9rem] px-6 py-3 text-sm font-semibold backdrop-blur-md bg-black/90 hover:bg-black text-green-400 border border-green-500/20 hover:border-green-500/40 transition-all duration-300 group-hover:-translate-y-0.5"
            >
              <span className="mr-2">▶</span> Run Selection
            </Button>
          </div>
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
        className="relative z-10 flex gap-5 mb-4 text-xs text-neutral-400"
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
        <div className="relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/10 p-1 shadow-2xl shadow-black/20">
          <DecoPathsSmall hue={35} />
          <canvas ref={canvasRef} width={W} height={H} className="w-full rounded-[1.25rem] bg-neutral-950/90" />
        </div>
      </motion.div>

      {/* Stats row */}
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
