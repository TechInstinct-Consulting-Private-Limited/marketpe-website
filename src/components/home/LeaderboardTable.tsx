
import { Medal } from "lucide-react";

import PlayerAvatar from "@/components/common/PlayerAvatar";

import type {
  LeaderboardPlayer,
  LeaderboardPeriod,
} from "@/config/leaderboard";

interface LeaderboardTableProps {
  players: LeaderboardPlayer[];
  period: LeaderboardPeriod;
}

const medalColors = [
  "#D97706",
  "#64748B",
  "#B45309",
];

export default function LeaderboardTable({
  players,
  period,
}: LeaderboardTableProps) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">

      {/* Table Heading */}

      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">

        <div>

          <h3 className="text-base font-bold text-[#081C2C]">
            Top Rankings
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {period} player standings
          </p>

        </div>

        <span className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
          {players.length} Players
        </span>

      </div>

      {/* Responsive Table */}

      <div className="overflow-x-auto">

        <table className="w-full min-w-[300px] border-collapse text-left">

          <thead className="bg-slate-50">

            <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">

              <th scope="col" className="px-3 py-3 sm:px-5">
                Rank
              </th>

              <th scope="col" className="px-2 py-3">
                Player
              </th>

              <th scope="col" className="hidden px-3 py-3 text-center sm:table-cell">
                Accuracy
              </th>

              <th scope="col" className="px-3 py-3 text-right sm:px-5">
                Points
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {players.map((player, index) => {
              const rank = index + 1;

              const accuracy =
                player.predictions[period] > 0
                  ? Math.round(
                      (
                        player.correctPredictions[period] /
                        player.predictions[period]
                      ) * 100
                    )
                  : 0;

              return (
                <tr
                  key={player.id}
                  className="transition-colors hover:bg-emerald-50/40"
                >
                  {/* Rank */}

                  <td className="px-3 py-3 sm:px-5">

                    <div className="flex items-center gap-1">

                      {rank <= 3 ? (
                        <Medal
                          size={21}
                          style={{
                            color: medalColors[index],
                          }}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="w-[21px] text-center text-sm font-semibold text-slate-500">
                          {rank}
                        </span>
                      )}

                      {rank <= 3 && (
                        <span className="text-xs font-bold text-slate-600">
                          {rank}
                        </span>
                      )}

                    </div>

                  </td>

                  {/* Player Information */}

                  <td className="px-2 py-3">

                    <div className="flex items-center gap-2 sm:gap-3">

                      <PlayerAvatar
                        initials={player.initials}
                        color={player.color}
                        background={player.background}
                        size={36}
                      />

                      <div className="min-w-0">

                        <p className="text-xs font-semibold text-[#081C2C] sm:text-sm">
                          {player.username}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          {player.predictions[period]} predictions
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* Accuracy */}

                  <td className="hidden px-3 py-3 text-center sm:table-cell">

                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                      {accuracy}%
                    </span>

                  </td>

                  {/* Points */}

                  <td className="px-3 py-3 text-right sm:px-5">

                    <span className="text-sm font-bold text-[#00865D] tabular-nums">
                      {player.points[period].toLocaleString("en-IN")}
                    </span>

                    <p className="mt-1 text-[10px] text-slate-400">
                      pts
                    </p>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

      {/* Table Footer */}

      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
        Showing top {players.length} demo players
      </div>

    </div>
  );
}
