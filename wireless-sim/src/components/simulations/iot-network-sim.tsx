"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

function DecoративPaths({ color = "currentColor", className = "" }: { color?: string; className?: string }) {
  const paths = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    d: `M-${200 - i * 8} -${100 + i * 5}C-${200 - i * 8} -${100 + i * 5} -${160 - i * 8} ${120 - i * 5} ${80 - i * 8} ${180 - i * 5}C${320 - i * 8} ${240 - i * 5} ${360 - i * 8} ${400 - i * 5} ${360 - i * 8} ${400 - i * 5}`,
    width: 0.3 + i * 0.04,
  }));
  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 400 200" fill="none" preserveAspectRatio="none">
        <title>Decorative Paths</title>
        {paths.map((p) => (
          <motion.path
            key={p.id}
            d={p.d}
            stroke={color}
            strokeWidth={p.width}
            strokeOpacity={0.05 + p.id * 0.015}
            initial={{ pathLength: 0.3, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: [0.2, 0.5, 0.2], pathOffset: [0, 1, 0] }}
            transition={{ duration: 18 + ((p.id * 29) % 80) / 10, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </svg>
    </div>
  );
}

interface Particle {
  x: number; y: number; targetX: number; targetY: number;
  color: string; speed: number; size: number; progress: number;
}

interface ClusterDef {
  cx: number; cy: number; color: string;
  ch: { x: number; y: number };
}

interface NodeDef {
  x: number; y: number; chIndex: number;
}

export function IoTNetworkSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"unclustered" | "clustered">("unclustered");
  const modeRef = useRef(mode);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const drawRef = useRef<(() => void) | null>(null);
  const nodesRef = useRef<NodeDef[]>([]);
  const clustersRef = useRef<ClusterDef[]>([]);
  const initialized = useRef(false);

  useEffect(() => {
    modeRef.current = mode;
    particlesRef.current = [];
  }, [mode]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const bs = { x: W / 2, y: 60, radius: 22 };

    if (!initialized.current) {
      clustersRef.current = [
        { cx: W * 0.21, cy: H * 0.76, color: "#4facfe", ch: { x: W * 0.21, y: H * 0.76 - 50 } },
        { cx: W * 0.42, cy: H * 0.84, color: "#4facfe", ch: { x: W * 0.42, y: H * 0.84 - 50 } },
        { cx: W * 0.63, cy: H * 0.84, color: "#4facfe", ch: { x: W * 0.63, y: H * 0.84 - 50 } },
        { cx: W * 0.84, cy: H * 0.76, color: "#4facfe", ch: { x: W * 0.84, y: H * 0.76 - 50 } },
      ];
      clustersRef.current.forEach((cluster, cIndex) => {
        for (let i = 0; i < 10; i++) {
          const angle = Math.random() * Math.PI + 0.2;
          const dist = Math.random() * 60 + 30;
          nodesRef.current.push({
            x: cluster.cx + Math.cos(angle) * dist,
            y: cluster.cy + Math.sin(angle) * dist,
            chIndex: cIndex,
          });
        }
      });
      initialized.current = true;
    }

    const nodes = nodesRef.current;
    const clusters = clustersRef.current;
    const currentMode = modeRef.current;

    if (currentMode === "unclustered") {
      if (Math.random() < 0.6) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        particlesRef.current.push({ x: n.x, y: n.y, targetX: bs.x, targetY: bs.y, color: "#ff6b6b", speed: 0.015, size: 2.5, progress: 0 });
      }
    } else {
      if (Math.random() < 0.3) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        const ch = clusters[n.chIndex].ch;
        particlesRef.current.push({ x: n.x, y: n.y, targetX: ch.x, targetY: ch.y, color: "#ffffff", speed: 0.04, size: 1.5, progress: 0 });
      }
      if (Math.random() < 0.15) {
        const c = clusters[Math.floor(Math.random() * clusters.length)];
        particlesRef.current.push(
          { x: c.ch.x, y: c.ch.y, targetX: bs.x, targetY: bs.y, color: "#00f2fe", speed: 0.02, size: 3.5, progress: 0 },
          { x: c.ch.x - 4, y: c.ch.y, targetX: bs.x - 2, targetY: bs.y, color: "#00f2fe", speed: 0.02, size: 2, progress: 0 },
          { x: c.ch.x + 4, y: c.ch.y, targetX: bs.x + 2, targetY: bs.y, color: "#00f2fe", speed: 0.02, size: 2, progress: 0 },
        );
      }
    }

    ctx.clearRect(0, 0, W, H);

    ctx.lineWidth = 1;
    if (currentMode === "unclustered") {
      ctx.strokeStyle = "rgba(255, 107, 107, 0.12)";
      nodes.forEach((n) => { ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(bs.x, bs.y); ctx.stroke(); });
    } else {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      nodes.forEach((n) => { const ch = clusters[n.chIndex].ch; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(ch.x, ch.y); ctx.stroke(); });
      ctx.strokeStyle = "rgba(0, 242, 254, 0.25)"; ctx.lineWidth = 2;
      clusters.forEach((c) => { ctx.beginPath(); ctx.moveTo(c.ch.x, c.ch.y); ctx.lineTo(bs.x, bs.y); ctx.stroke(); });
    }

    ctx.beginPath(); ctx.arc(bs.x, bs.y, bs.radius, 0, Math.PI * 2);
    ctx.fillStyle = currentMode === "unclustered" ? "#ff6b6b" : "#00f2fe"; ctx.fill();

    nodes.forEach((n) => {
      ctx.beginPath(); ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = currentMode === "unclustered" ? "#ff8787" : "#555"; ctx.fill();
    });

    if (currentMode === "clustered") {
      clusters.forEach((c) => {
        ctx.beginPath(); ctx.arc(c.ch.x, c.ch.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#00f2fe"; ctx.fill();
      });
    }

    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.progress += p.speed; p.x += (p.targetX - p.x) * p.speed; p.y += (p.targetY - p.y) * p.speed;
      if (p.progress >= 1) { particlesRef.current.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.shadowBlur = 8; ctx.shadowColor = p.color; ctx.fill(); ctx.shadowBlur = 0;
    }

    animRef.current = requestAnimationFrame(() => drawRef.current?.());
  }, []);

  useEffect(() => {
    drawRef.current = draw;
    animRef.current = requestAnimationFrame(() => drawRef.current?.());
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const isClustered = mode === "clustered";

  const words = "IoT Network Simulator".split(" ");

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start overflow-hidden bg-white dark:bg-neutral-950 py-12 px-4">
      {/* Background animated paths */}
      <DecoративPaths color={isClustered ? "#00f2fe" : "#ff6b6b"} />
      <DecoративPaths color={isClustered ? "#00f2fe" : "#ff6b6b"} className="scale-x-[-1]" />

      {/* Animated title */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="relative z-10 mb-10 text-center">
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tighter">
          {words.map((word, wi) => (
            <span key={wi} className="inline-block mr-4 last:mr-0">
              {word.split("").map((letter, li) => (
                <motion.span
                  key={`${wi}-${li}`}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: wi * 0.1 + li * 0.03, type: "spring", stiffness: 150, damping: 25 }}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-700/80 dark:from-white dark:to-white/80"
                >
                  {letter}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="mt-4 text-neutral-500 dark:text-neutral-400 text-lg max-w-xl mx-auto"
        >
          Compare direct-link chaos vs organized IMIMO-5G BEE clustered routing in real time
        </motion.p>
      </motion.div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="relative z-10 w-full max-w-4xl mb-6"
      >
        <div className="flex flex-wrap justify-center gap-4">
          {[
            { label: "Protocol", value: isClustered ? "IMIMO-5G BEE" : "Direct Link" },
            { label: "Active Transmissions", value: isClustered ? "4 (Aggregated)" : "40" },
            { label: "Network Congestion", value: isClustered ? "Optimal" : "Critical", highlight: true },
          ].map((stat) => (
            <div
              key={stat.label}
              className="backdrop-blur-xl bg-white/5 dark:bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-3 text-center"
            >
              <div className="text-[10px] uppercase tracking-widest text-neutral-500 dark:text-neutral-500 mb-1">{stat.label}</div>
              <div className={`text-sm font-bold ${
                stat.highlight
                  ? isClustered ? "text-cyan-400" : "text-red-400"
                  : "text-neutral-900 dark:text-white"
              }`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Mode selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="relative z-10 flex items-center gap-3 mb-6"
      >
        <div className="inline-flex rounded-2xl p-1 backdrop-blur-xl bg-white/5 dark:bg-white/[0.03] border border-white/10">
          <button
            onClick={() => setMode("unclustered")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              !isClustered
                ? "bg-red-500/20 text-red-400 shadow-lg shadow-red-500/10"
                : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            Unclustered (Direct)
          </button>
          <button
            onClick={() => setMode("clustered")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isClustered
                ? "bg-cyan-500/20 text-cyan-400 shadow-lg shadow-cyan-500/10"
                : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            Clustered (IMIMO-5G BEE)
          </button>
        </div>
        <span className="text-neutral-600 dark:text-neutral-500 text-sm">
          Streams: <span className={`font-bold ${isClustered ? "text-cyan-400" : "text-red-400"}`}>{isClustered ? "4 MIMO" : "40"}</span>
        </span>
      </motion.div>

      {/* Canvas wrapped in glass card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="relative z-10 w-full max-w-4xl"
      >
        <div className="relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/10 p-1 shadow-2xl shadow-black/20">
          <div className="absolute inset-0 pointer-events-none">
            <DecoративPaths color={isClustered ? "#00f2fe" : "#ff6b6b"} />
          </div>
          <canvas
            ref={canvasRef}
            width={950}
            height={500}
            className="w-full rounded-[1.25rem] bg-neutral-950/90"
          />
        </div>
      </motion.div>
    </div>
  );
}
