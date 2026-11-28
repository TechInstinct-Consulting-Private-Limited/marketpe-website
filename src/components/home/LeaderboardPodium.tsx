
"use client";

import { Crown, Trophy } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import PlayerAvatar from "@/components/common/PlayerAvatar";

import type {
  LeaderboardPlayer,
  LeaderboardPeriod,
} from "@/config/leaderboard";

interface LeaderboardPodiumProps {
  players: LeaderboardPlayer[];
  period: LeaderboardPeriod;
}

const podiumStyles = {
  1: {
    height: 125,
    background: "linear-gradient(180deg, #F4C451, #B77916)",
    border: "#FFD875",
    label: "GOLD",
    avatarSize: 76,
  },
  2: {
    height: 95,
    background: "linear-gradient(180deg, #A7B6C8, #64748B)",
    border: "#CBD5E1",
    label: "SILVER",
    avatarSize: 60,
  },
  3: {
    height: 75,
    background: "linear-gradient(180deg, #D89A68, #96552F)",
    border: "#E5AD7F",
    label: "BRONZE",
    avatarSize: 60,
  },
};

export default function LeaderboardPodium({
  players,
  period,
}: LeaderboardPodiumProps) {
  const reduceMotion = useReducedMotion();

  const podiumOrder = [2, 1, 3] as const;

  return (
    <div className="relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-[#062B36] p-4 sm:p-6">

      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#00BF83]/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl"
      />

      {/* Podium Heading */}

      <div className="flex flex-col items-center text-center">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10">

          <Trophy
            size={26}
            className="text-[#FFCB66]"
          />

        </div>

        <h3 className="mt-3 text-xl font-bold text-white">
          Top Performers
        </h3>

        <p className="mt-1 text-xs text-slate-300">
          {period} leaderboard champions
        </p>

      </div>

      {/* Podium */}

      <div className="mt-8 grid flex-1 grid-cols-3 items-end gap-2 sm:gap-4">

        {podiumOrder.map((rank) => {
          const player = players[rank - 1];

          if (!player) return null;

          const style = podiumStyles[rank];

          return (
            <motion.div
              key={`${period}-${player.id}`}
              initial={{
                opacity: reduceMotion ? 1 : 0,
                y: reduceMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.35,
                delay: reduceMotion ? 0 : rank * 0.08,
              }}
              className="flex min-w-0 flex-col items-center"
            >
              {/* Winner Crown */}

              {rank === 1 && (
                <motion.div
                  animate={
                    reduceMotion
                      ? undefined
                      : { y: [0, -5, 0] }
                  }
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mb-2"
                >
                  <Crown
                    size={30}
                    fill="#FFCB66"
                    className="text-[#FFCB66]"
                  />
                </motion.div>
              )}

              {/* Player Avatar */}

              <PlayerAvatar
                initials={player.initials}
                color={player.color}
                background={player.background}
                size={style.avatarSize}
                borderColor={style.border}
              />

              {/* Player Name */}

              <p
                title={player.username}
                className="mt-3 w-full truncate text-center text-[11px] font-semibold text-white sm:text-sm"
              >
                {player.username}
              </p>

              {/* Player Points */}

              <p className="mt-1 text-center text-xs font-bold text-[#00D6B0] tabular-nums sm:text-sm">

                {player.points[period].toLocaleString("en-IN")}

                <span className="ml-1 text-[10px] font-medium">
                  pts
                </span>

              </p>

              {/* Podium Block */}

              <div
                className="mt-4 flex w-full flex-col items-center justify-center rounded-t-xl border-t-2 shadow-lg"
                style={{
                  height: style.height,
                  background: style.background,
                  borderColor: style.border,
                }}
              >
                <span className="text-3xl font-black text-white sm:text-4xl">
                  {rank}
                </span>

                <span className="mt-1 text-[10px] font-bold tracking-widest text-white">
                  {style.label}
                </span>

              </div>

            </motion.div>
          );
        })}

      </div>

      <div className="mt-4 text-center text-[11px] text-slate-400">
        Demo leaderboard
      </div>

    </div>
  );
}
