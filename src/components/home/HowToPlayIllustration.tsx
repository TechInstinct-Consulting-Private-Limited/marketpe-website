
"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import type {
  HowToPlayStep,
} from "@/config/howToPlay";

interface HowToPlayIllustrationProps {
  step: HowToPlayStep;
}

export default function HowToPlayIllustration({
  step,
}: HowToPlayIllustrationProps) {
  const reduceMotion = useReducedMotion();

  const Icon = step.icon;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-[210px] w-full items-center justify-center sm:h-[240px]"
    >
      {/* Background Glow */}

      <div
        className="absolute h-44 w-44 rounded-full opacity-30 blur-3xl"
        style={{
          backgroundColor: step.background,
        }}
      />

      {/* Outer Circle */}

      <div
        className="absolute h-[190px] w-[190px] rounded-full border sm:h-[220px] sm:w-[220px]"
        style={{
          borderColor: `${step.color}20`,
        }}
      />

      {/* Rotating Orbit */}

      <motion.div
        animate={
          reduceMotion
            ? { rotate: 0 }
            : { rotate: 360 }
        }
        transition={{
          duration: reduceMotion ? 0 : 20,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "linear",
        }}
        className="absolute h-[165px] w-[165px] rounded-full border border-dashed sm:h-[190px] sm:w-[190px]"
        style={{
          borderColor: `${step.color}60`,
        }}
      >
        {/* Orbit Dot 1 */}

        <div
          className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
          style={{
            backgroundColor: step.color,
          }}
        />

        {/* Orbit Dot 2 */}

        <div
          className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
          style={{
            backgroundColor: step.color,
          }}
        />
      </motion.div>

      {/* Inner Circle */}

      <div
        className="absolute h-[140px] w-[140px] rounded-full border sm:h-[160px] sm:w-[160px]"
        style={{
          backgroundColor: step.background,
          borderColor: `${step.color}15`,
        }}
      />

      {/* Main Floating Icon */}

      <motion.div
        animate={
          reduceMotion
            ? { y: 0 }
            : { y: [0, -7, 0] }
        }
        transition={{
          duration: reduceMotion ? 0 : 3,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="relative flex h-[105px] w-[105px] items-center justify-center rounded-3xl border bg-white shadow-lg sm:h-[120px] sm:w-[120px]"
        style={{
          color: step.color,
          borderColor: `${step.color}25`,
          boxShadow: `0 12px 35px ${step.color}15`,
        }}
      >
        <Icon
          size={58}
          strokeWidth={1.5}
        />
      </motion.div>

      {/* Decorative Floating Dot */}

      <motion.div
        animate={
          reduceMotion
            ? { y: 0, opacity: 0.6 }
            : {
                y: [0, -8, 0],
                opacity: [0.4, 1, 0.4],
              }
        }
        transition={{
          duration: 3,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-[22%] top-[20%] h-2 w-2 rounded-full"
        style={{
          backgroundColor: step.color,
        }}
      />

      <motion.div
        animate={
          reduceMotion
            ? { y: 0, opacity: 0.5 }
            : {
                y: [0, 8, 0],
                opacity: [0.3, 0.8, 0.3],
              }
        }
        transition={{
          duration: 4,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[20%] right-[22%] h-2.5 w-2.5 rounded-full"
        style={{
          backgroundColor: step.color,
        }}
      />
    </div>
  );
}
