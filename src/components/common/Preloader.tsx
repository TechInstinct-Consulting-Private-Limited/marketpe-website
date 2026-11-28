
"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

const candles = [
  { height: 24, color: "#00BF83", delay: 0 },
  { height: 38, color: "#00BF83", delay: 0.12 },
  { height: 28, color: "#FF9428", delay: 0.24 },
  { height: 48, color: "#00BF83", delay: 0.36 },
  { height: 62, color: "#00BF83", delay: 0.48 },
];

export default function Preloader() {
  const [loading, setLoading] = useState(true);
  const reduceMotion = useReducedMotion();

useEffect(() => {
  const timer = window.setTimeout(() => {
    setLoading(false);
  }, 2250);

  return () => {
    window.clearTimeout(timer);
  };
}, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="marketpe-preloader"
          role="status"
          aria-label="Loading MarketPe"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
          }}
        >
          <div className="marketpe-loader-content">

            {/* Candlestick Animation */}
            <div
              className="marketpe-loader-candles"
              aria-hidden="true"
            >
              {candles.map((candle, index) => (
                <div
                  key={index}
                  className="marketpe-loader-candle"
                  style={{
                    height: `${candle.height}px`,
                    backgroundColor: candle.color,
                    color: candle.color,
                    animationDelay: `${candle.delay}s`,
                  }}
                />
              ))}
            </div>

            {/* Temporary MarketPe Logo */}
            <div className="marketpe-loader-logo">
              MARKET<span>PE</span>
            </div>

            {/* Loading Text */}
            <p className="marketpe-loader-text">
              LOADING EXPERIENCE
            </p>

            {/* Progress Animation */}
            <div
              className="marketpe-loader-progress"
              aria-hidden="true"
            >
              <div className="marketpe-loader-progress-bar" />
            </div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
