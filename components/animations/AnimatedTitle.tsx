"use client";

import { motion } from "framer-motion";

interface AnimatedTitleProps {
  text1: string;
  text2: string;
  className?: string;
}

export default function AnimatedTitle({ 
  text1, 
  text2, 
  className = "" 
}: AnimatedTitleProps) {
  const hasCustomSize = /\btext-(xs|sm|base|lg|xl|\dxl)\b/.test(className);
  return (
    <h2
      className={`flex flex-wrap gap-x-3 md:gap-x-4 font-black font-display tracking-tight leading-tight ${
        hasCustomSize ? "" : "text-4xl lg:text-6xl"
      } ${className}`.trim()}
    >
      {/* Part 1: Solid Text fading in */}
      <motion.span
        className="text-main drop-shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {text1}
      </motion.span>

      {/* Part 2: Outlined Text sweeping carefully to Solid Accent */}
      <span className="relative inline-block w-fit">
        <motion.span
          className="block text-transparent pb-[0.18em] -mb-[0.18em]"
          style={{ WebkitTextStroke: "2px rgb(var(--accent) / 0.25)" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
          {text2}
        </motion.span>
        
        <motion.span
          className="absolute top-0 left-0 text-accent overflow-hidden whitespace-nowrap pb-[0.18em] -mb-[0.18em] drop-shadow-[0_0_20px_rgb(var(--accent)/0.35)]"
          initial={{ width: "0%" }}
          whileInView={{ width: "100%" }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeInOut" }}
        >
          {text2}
        </motion.span>
      </span>
    </h2>
  );
}
