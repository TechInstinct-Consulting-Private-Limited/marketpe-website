
"use client";

import { useState } from "react";
import { Search, X, ArrowUpRight } from "lucide-react";

const searchItems = [
  { name: "NIFTY 50", category: "Market", href: "#markets" },
  { name: "BANK NIFTY", category: "Market", href: "#markets" },
  { name: "SENSEX", category: "Market", href: "#markets" },
  { name: "Prediction Contests", category: "Contest", href: "#contests" },
  { name: "Leaderboard", category: "Rankings", href: "#leaderboard" },
];

export default function SearchBar() {
  const [query, setQuery] = useState("");

  const results = searchItems.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div
      className="relative z-30 w-full"
      onKeyDown={(event) => {
        if (event.key === "Escape") setQuery("");
      }}
    >
      <div className="flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition-all focus-within:border-[#00BF83] focus-within:ring-2 focus-within:ring-[#00BF83]/10">

        <Search
          size={21}
          className="shrink-0 text-slate-400"
          aria-hidden="true"
        />

        <input
          type="search"
          aria-label="Search markets and contests"
          placeholder="Search markets, contests and more..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full bg-transparent text-sm text-[#081C2C] outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
        />

        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {query.trim() && (
        <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

          <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Search Results
          </div>

          {results.length > 0 ? (
            results.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => setQuery("")}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-emerald-50"
              >
                <Search size={17} className="text-[#00865D]" />

                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#081C2C]">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.category}
                  </p>
                </div>

                <ArrowUpRight
                  size={16}
                  className="text-slate-400"
                />
              </a>
            ))
          ) : (
            <p className="p-5 text-center text-sm text-slate-500">
              No matching results found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
