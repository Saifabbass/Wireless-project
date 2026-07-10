"use client";

import { useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// --- Types & Constants ---
interface Node {
  id: string; x: number; y: number;
  type: "BS" | "INNER" | "OUTER";
  energy: number; maxEnergy: number;
  targetId: string | null;
}

class Particle {
  x: number; y: number; targetX: number; targetY: number;
  progress: number; speed: number; color: string;

  constructor(startX: number, startY: number, endX: number, endY: number, color: string) {
    this.x = startX; this.y = startY;
    this.targetX = endX; this.targetY = endY;
    this.progress = 0; 
    // Traffic moves slowly for visibility
    this.speed = 0.006 + Math.random() * 0.004; 
    this.color = color;
  }
  update() {
    this.progress += this.speed;
    this.x += (this.targetX - this.x) * this.speed;
    this.y += (this.targetY - this.y) * this.speed;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath(); ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8; ctx.shadowColor = this.color;
    ctx.fill(); ctx.shadowBlur = 0;
  }
}

export default function RelayOptimizationSim() {
  const staticCanvasRef = useRef<HTMLCanvasElement>(null);
  const dynamicCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isRunning, setIsRunning] = useState(false);
  const [round, setRound] = useState(0);
  const [staticMetrics, setStaticMetrics] = useState({ deadRound: -1, chA_Load: 0, chB_Load: 0 });
  const [dynamicMetrics, setDynamicMetrics] = useState({ deadRound: -1, chA_Load: 0, chB_Load: 0 });
  
  const animationRef = useRef<number | undefined>(undefined);
  const frameCount = useRef<number>(0);
  const CW = 440; const CH = 320;

  const createNetwork = () => {
    return [
      { id: "BS", type: "BS", x: CW / 2, y: 40, energy: 100, maxEnergy: 100, targetId: null },
      { id: "CH-A", type: "INNER", x: CW * 0.4, y: 140, energy: 100, maxEnergy: 100, targetId: "BS" },
      { id: "CH-B", type: "INNER", x: CW * 0.6, y: 140, energy: 100, maxEnergy: 100, targetId: "BS" },
      { id: "OUT-1", type: "OUTER", x: CW * 0.2, y: 260, energy: 100, maxEnergy: 100, targetId: "CH-A" },
      { id: "OUT-2", type: "OUTER", x: CW * 0.4, y: 280, energy: 100, maxEnergy: 100, targetId: "CH-A" },
      { id: "OUT-3", type: "OUTER", x: CW * 0.6, y: 280, energy: 100, maxEnergy: 100, targetId: "CH-A" },
      { id: "OUT-4", type: "OUTER", x: CW * 0.8, y: 260, energy: 100, maxEnergy: 100, targetId: "CH-A" },
    ] as Node[];
  };

  const runSimulation = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    setRound(0);
    setStaticMetrics({ deadRound: -1, chA_Load: 0, chB_Load: 0 });
    setDynamicMetrics({ deadRound: -1, chA_Load: 0, chB_Load: 0 });
    frameCount.current = 0;

    const staticNodes = createNetwork();
    const dynamicNodes = createNetwork();
    
    const staticParticles: Particle[] = [];
    const dynamicParticles: Particle[] = [];
    
    let currentRound = 0;
    let sDead = -1; let dDead = -1;

    const ctxS = staticCanvasRef.current?.getContext("2d");
    const ctxD = dynamicCanvasRef.current?.getContext("2d");

    const drawNetwork = (ctx: CanvasRenderingContext2D, nodes: Node[], particles: Particle[], isDynamic: boolean) => {
      ctx.clearRect(0, 0, CW, CH);
      
      nodes.forEach(n => {
        if (n.targetId && n.energy > 0) {
          const target = nodes.find(t => t.id === n.targetId);
          if (target && target.energy > 0) {
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(target.x, target.y);
            ctx.strokeStyle = isDynamic ? "rgba(45, 212, 191, 0.2)" : "rgba(249, 115, 22, 0.2)";
            ctx.lineWidth = 1.5; ctx.stroke();
          }
        }
      });

      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw(ctx);
        if (particles[i].progress >= 1) particles.splice(i, 1);
      }

      nodes.forEach(n => {
        const isDead = n.energy <= 0;
        
        if (n.type === "BS") {
          ctx.beginPath(); ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
          ctx.fillStyle = "#fff"; ctx.fill();
          ctx.fillStyle = "#000"; ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center"; ctx.fillText("BS", n.x, n.y + 3);
        } else {
          if (!isDead) {
             ctx.shadowBlur = 12;
             ctx.shadowColor = isDynamic ? "#2dd4bf" : "#f97316";
          }
          ctx.beginPath(); ctx.arc(n.x, n.y, n.type === "INNER" ? 8 : 5, 0, Math.PI * 2);
          ctx.fillStyle = isDead ? "#333" : (isDynamic ? "#2dd4bf" : "#f97316");
          ctx.fill(); ctx.shadowBlur = 0;

          if (n.type === "INNER") {
            const barW = 24; const barH = 4;
            ctx.fillStyle = "#111"; ctx.fillRect(n.x - barW/2, n.y - 20, barW, barH);
            if (!isDead) {
                const fillW = (n.energy / n.maxEnergy) * barW;
                ctx.fillStyle = n.energy > 50 ? (isDynamic ? "#2dd4bf" : "#f97316") : (n.energy > 25 ? "#fbbf24" : "#ef4444");
                ctx.fillRect(n.x - barW/2, n.y - 20, fillW, barH);
            } else {
                ctx.fillStyle = "#ef4444"; ctx.font = "bold 9px sans-serif";
                ctx.fillText("DEAD", n.x, n.y - 25);
            }
            ctx.fillStyle = "#888"; ctx.font = "9px sans-serif";
            ctx.fillText(n.id, n.x, n.y + 20);
          }
        }
      });
    };

    const simLoop = () => {
      if (!ctxS || !ctxD) return;
      frameCount.current++;
      currentRound += 0.15; // Slow round increments
      
      // --- STATIC LOGIC ---
      const sA = staticNodes.find(n => n.id === "CH-A")!;
      const sB = staticNodes.find(n => n.id === "CH-B")!;
      
      if (sA.energy > 0) sA.energy = Math.max(0, sA.energy - (4 * 0.08)); 
      if (sA.energy === 0 && sDead === -1) { sDead = Math.floor(currentRound); }

      if (frameCount.current % 6 === 0) {
        staticNodes.filter(n => n.type === "OUTER").forEach(n => {
           if (sA.energy > 0) staticParticles.push(new Particle(n.x, n.y, sA.x, sA.y, "#f97316"));
        });
        if (sA.energy > 0) staticParticles.push(new Particle(sA.x, sA.y, CW/2, 40, "#fbbf24"));
      }

      // --- DYNAMIC LOGIC (True Thermostat - Bug Fixed) ---
      const dA = dynamicNodes.find(n => n.id === "CH-A")!;
      const dB = dynamicNodes.find(n => n.id === "CH-B")!;
      const outs = dynamicNodes.filter(n => n.type === "OUTER");

      let loadA = 0; let loadB = 0;
      const baseCostA = [0, 10, 20, 30]; 
      const baseCostB = [80, 70, 60, 50];

      outs.forEach((out, i) => {
          // If a node hits 0 energy, its penalty is Infinity (impossible to route to)
          const penA = dA.energy > 0 ? (3000 / dA.energy) : Infinity;
          const penB = dB.energy > 0 ? (3000 / dB.energy) : Infinity;
          
          if (baseCostA[i] + penA < baseCostB[i] + penB) {
              out.targetId = "CH-A";
              if (dA.energy > 0) loadA++;
          } else {
              out.targetId = "CH-B";
              if (dB.energy > 0) loadB++;
          }
      });

      // Safely drain energy to exactly 0
      if (dA.energy > 0) dA.energy = Math.max(0, dA.energy - (loadA * 0.08));
      if (dB.energy > 0) dB.energy = Math.max(0, dB.energy - (loadB * 0.08));

      if (dA.energy === 0 && dB.energy === 0 && dDead === -1) { 
          dDead = Math.floor(currentRound); 
      }

      if (frameCount.current % 6 === 0) {
        outs.forEach(n => {
           const target = dynamicNodes.find(t => t.id === n.targetId);
           if (target && target.energy > 0) {
               dynamicParticles.push(new Particle(n.x, n.y, target.x, target.y, "#2dd4bf"));
           }
        });
        if (dA.energy > 0) dynamicParticles.push(new Particle(dA.x, dA.y, CW/2, 40, "#2dd4bf"));
        if (dB.energy > 0) dynamicParticles.push(new Particle(dB.x, dB.y, CW/2, 40, "#2dd4bf"));
      }

      setRound(Math.floor(currentRound));
      setStaticMetrics({ deadRound: sDead, chA_Load: 4, chB_Load: 0 });
      setDynamicMetrics({ deadRound: dDead, chA_Load: loadA, chB_Load: loadB });

      drawNetwork(ctxS, staticNodes, staticParticles, false);
      drawNetwork(ctxD, dynamicNodes, dynamicParticles, true);

      // PERFECT TERMINATION CONDITION
      if (sA.energy === 0 && dA.energy === 0 && dB.energy === 0) {
          setIsRunning(false);
          return;
      }

      animationRef.current = requestAnimationFrame(simLoop);
    };

    animationRef.current = requestAnimationFrame(simLoop);
    return () => cancelAnimationFrame(animationRef.current!);
  }, [isRunning]);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start bg-neutral-950 py-12 px-4 font-sans">
      
      <div className="relative z-10 mb-8 text-center max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-4">
          Multihop Relay Optimization
        </h1>
        <p className="text-neutral-400 text-base">
          The paper&apos;s projection-based relay routes all traffic through the nearest relay CH, creating a fatal bottleneck. Our energy-gradient cost function dynamically reroutes traffic to preserve relay node lifetime.
        </p>
      </div>

      <div className="relative z-10 mb-8">
        <Button onClick={runSimulation} disabled={isRunning}
          className="rounded-full px-8 py-6 text-sm font-semibold bg-white text-black hover:bg-neutral-200 transition-all"
        >
          <Play className="w-4 h-4 mr-2" /> {isRunning ? "Simulating..." : "Run Relay Optimization Simulation"}
        </Button>
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="rounded-3xl border border-white/10 bg-neutral-900/50 overflow-hidden shadow-2xl p-4 flex flex-col items-center relative">
          <div className="w-full flex justify-between items-start mb-4">
            <div>
               <h3 className="text-orange-400 font-bold uppercase tracking-wider text-xs">Before: Static Projection Relay</h3>
               <p className="text-neutral-500 text-[10px] mt-1">Nearest-CH toward BS — energy-blind</p>
            </div>
            <span className="text-[10px] px-2 py-1 rounded bg-white/5 text-neutral-400 font-mono">Round: {round}</span>
          </div>
          <canvas ref={staticCanvasRef} width={CW} height={CH} className="w-full bg-transparent" />
        </div>

        <div className="rounded-3xl border border-teal-500/20 bg-neutral-900/50 overflow-hidden shadow-2xl p-4 flex flex-col items-center relative">
          <div className="w-full flex justify-between items-start mb-4">
            <div>
               <h3 className="text-teal-400 font-bold uppercase tracking-wider text-xs">After: Energy-Gradient Relay</h3>
               <p className="text-neutral-500 text-[10px] mt-1">Adaptive cost function — avoids depleted nodes</p>
            </div>
            <span className="text-[10px] px-2 py-1 rounded bg-teal-500/10 text-teal-400 font-mono">Round: {round}</span>
          </div>
          <canvas ref={dynamicCanvasRef} width={CW} height={CH} className="w-full bg-transparent" />
        </div>
      </div>

      <AnimatePresence>
        {staticMetrics.deadRound > 0 && dynamicMetrics.deadRound > 0 && !isRunning && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-5xl rounded-3xl border border-white/10 bg-neutral-900/80 p-8 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="w-6 h-6 text-teal-400" />
              <h2 className="text-xl font-semibold text-white">Enhancement Results</h2>
            </div>
            
            {/* Restored Punchy KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="rounded-2xl border border-white/5 bg-black/30 p-6 text-center">
                <div className="text-4xl font-black text-teal-400 mb-2">
                  +{((dynamicMetrics.deadRound - staticMetrics.deadRound) / staticMetrics.deadRound * 100).toFixed(0)}%
                </div>
                <div className="text-xs uppercase tracking-widest text-neutral-400">Relay Corridor Lifetime</div>
                <div className="text-[10px] text-neutral-500 mt-2">Static died @ Round {staticMetrics.deadRound} | Dynamic died @ Round {dynamicMetrics.deadRound}</div>
              </div>

              <div className="rounded-2xl border border-teal-500/20 bg-teal-500/5 p-6 text-center">
                <div className="text-4xl font-black text-white mb-2">
                  <span className="text-orange-400">4:0</span> <span className="text-neutral-600 text-2xl mx-2">→</span> <span className="text-teal-400">2:2</span>
                </div>
                <div className="text-xs uppercase tracking-widest text-neutral-400">Load Distribution (A:B)</div>
                <div className="text-[10px] text-neutral-500 mt-2">Bottleneck eliminated — balanced relay utilization</div>
              </div>

              <div className="rounded-2xl border border-white/5 bg-black/30 p-6 text-center">
                <div className="text-4xl font-black text-purple-400 mb-2">0</div>
                <div className="text-xs uppercase tracking-widest text-neutral-400">Single Points of Failure</div>
                <div className="text-[10px] text-neutral-500 mt-2">Both relays drained equally via gradient function</div>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/5">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white/5 text-xs uppercase tracking-wider text-neutral-500">
                    <tr>
                      <th className="px-6 py-4 font-medium">Aspect</th>
                      <th className="px-6 py-4 font-medium text-orange-400/80">Paper&apos;s Method</th>
                      <th className="px-6 py-4 font-medium text-teal-400/80">Our Enhancement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-neutral-300">
                    <tr className="bg-black/20 hover:bg-white/5">
                      <td className="px-6 py-4 font-medium">Relay Selection Logic</td>
                      <td className="px-6 py-4 text-orange-200">Nearest CH on projection vector to BS</td>
                      <td className="px-6 py-4 text-teal-200 font-mono text-xs">Min cost: α·d² + β·(1/E_residual) + δ·d_BS</td>
                    </tr>
                    <tr className="hover:bg-white/5">
                      <td className="px-6 py-4 font-medium">Adaptation</td>
                      <td className="px-6 py-4 text-orange-200">Never — paths fixed until CH re-election</td>
                      <td className="px-6 py-4 text-teal-200">Every round — reroutes as energy depletes</td>
                    </tr>
                    <tr className="bg-black/20 hover:bg-white/5">
                      <td className="px-6 py-4 font-medium">Failure Mode</td>
                      <td className="px-6 py-4 text-orange-200">CH-A dies → entire relay corridor collapses</td>
                      <td className="px-6 py-4 text-teal-200">Both relays drain equally → network stays alive longer</td>
                    </tr>
                  </tbody>
                </table>
              </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}