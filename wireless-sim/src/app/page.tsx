"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Radio, Zap, BarChart3, Route } from "lucide-react";
import { BackgroundPaths } from "@/components/ui/background-paths";

const simulations = [
  {
    title: "IoT Network Simulator",
    description: "Visualize clustered vs unclustered routing protocols with real-time particle traffic simulation",
    href: "/network-simulator",
    icon: Radio,
    color: "text-cyan-400",
    border: "border-cyan-500/20 hover:border-cyan-500/40",
  },
  {
    title: "CH Selection",
    description: "Step-by-step visualization of the IMIMO-5G BEE cluster head election algorithm across 5 phases",
    href: "/ch-selection",
    icon: Zap,
    color: "text-amber-400",
    border: "border-amber-500/20 hover:border-amber-500/40",
  },
  {
    title: "Energy Comparison",
    description: "Before vs After — compare traditional LEACH-like routing against IMIMO-5G BEE over 1000 rounds",
    href: "/energy-comparison",
    icon: BarChart3,
    color: "text-green-400",
    border: "border-green-500/20 hover:border-green-500/40",
  },
  {
    title: "Relay Optimization",
    description: "Energy-gradient multihop relay — eliminates hotspot deaths near BS by dynamically rerouting inter-cluster traffic",
    href: "/relay-optimization",
    icon: Route,
    color: "text-cyan-400",
    border: "border-cyan-500/20 hover:border-cyan-500/40",
  },
];

export default function Home() {
  return (
    <BackgroundPaths title="Wireless Simulations">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8 max-w-6xl mx-auto"
      >
        {simulations.map((sim, i) => (
          <Link key={sim.href} href={sim.href}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.15 }}
              className={`group backdrop-blur-xl bg-white/5 dark:bg-black/30 border ${sim.border}
                rounded-2xl p-6 cursor-pointer transition-all duration-300
                hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30 hover:-translate-y-1`}
            >
              <sim.icon className={`w-8 h-8 ${sim.color} mb-4`} />
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">{sim.title}</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{sim.description}</p>
              <div className="mt-4 flex items-center gap-2 text-sm font-medium text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                Launch
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </BackgroundPaths>
  );
}
