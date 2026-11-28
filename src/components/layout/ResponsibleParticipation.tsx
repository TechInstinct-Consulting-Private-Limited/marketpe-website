
import {
  ShieldCheck,
  Info,
} from "lucide-react";

export default function ResponsibleParticipation() {
  return (
    <section
      id="responsible-participation"
      aria-labelledby="responsible-heading"
      className="flex h-full scroll-mt-24 flex-col rounded-2xl border border-white/10 bg-[#121E2B] p-5 transition-colors hover:border-violet-400/25 sm:p-6"
    >
      {/* Card Icon */}

      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/10">

        <ShieldCheck
          size={24}
          strokeWidth={1.8}
          className="text-[#C4B5FD]"
          aria-hidden="true"
        />

      </div>

      {/* Card Heading */}

      <h3
        id="responsible-heading"
        className="mt-4 text-base font-bold text-white"
      >
        Responsible Participation
      </h3>

      {/* Disclaimer */}

      <p className="mt-3 text-sm leading-7 text-slate-400">
        Market predictions involve uncertainty.
        Participate responsibly. MarketPe does
        not guarantee financial returns.
      </p>

      {/* Demo Information */}

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/5 bg-white/[0.025] p-3">

        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#C4B5FD]"
          aria-hidden="true"
        />

        <p className="text-xs leading-6 text-slate-400">
          Market information and rankings
          displayed in this website preview
          are illustrative and should not
          be considered investment advice.
        </p>

      </div>
    </section>
  );
}
