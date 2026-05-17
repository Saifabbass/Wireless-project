"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RelayOptimizationSim from "@/components/simulations/relay-optimization-sim";
import { FloatingPaths } from "@/components/ui/background-paths";

export default function RelayOptimizationPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white dark:bg-neutral-950">
      <div className="absolute inset-0">
        <FloatingPaths position={1} />
        <FloatingPaths position={-1} />
      </div>
      <div className="relative z-10 container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Simulations
        </Link>
        <RelayOptimizationSim />
      </div>
    </div>
  );
}
