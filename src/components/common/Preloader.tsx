"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

export default function Preloader() {
  const [loading, setLoading] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(false);
    }, 1800);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="marketpe-orbit-preloader"
          role="status"
          aria-label="Loading MarketPe"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
          }}
        >
          <div className="marketpe-orbit-content">

            {/* Background Glow */}

            <div
              className="marketpe-orbit-glow"
              aria-hidden="true"
            />

            {/* Logo and Orbit Ring */}

            <div className="marketpe-orbit-container">

              <motion.div
                className="marketpe-orbit-ring"
                aria-hidden="true"
                animate={{
                  rotate: reduceMotion ? 0 : 360,
                }}
                transition={{
                  duration: 1.6,
                  repeat: reduceMotion ? 0 : Infinity,
                  ease: "linear",
                }}
              />

              <div
                className="marketpe-orbit-inner-ring"
                aria-hidden="true"
              />

              <Image
                src="/branding/marketpe-logo.png"
                alt=""
                width={160}
                height={160}
                priority
                unoptimized
                className="marketpe-orbit-logo"
              />

            </div>

            {/* Brand Name */}

            <div className="marketpe-orbit-brand">
              MARKET<span>PE</span>
            </div>

            {/* Tagline */}

            <p className="marketpe-orbit-tagline">
              Think. Predict. Win.
            </p>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}