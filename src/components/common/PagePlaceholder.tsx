
import type { LucideIcon } from "lucide-react";

import { Construction } from "lucide-react";

interface PagePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  phase: string;
}

export default function PagePlaceholder({
  title,
  description,
  icon: Icon,
  phase,
}: PagePlaceholderProps) {
  return (
    <section className="w-full">

      <h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">
        {title}
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>

      <div className="mt-6 flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">

        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E0F8EE]">

          <Icon
            size={38}
            strokeWidth={1.7}
            className="text-[#00865D]"
          />

        </div>

        <h2 className="mt-6 text-xl font-bold text-[#081C2C]">
          {title} Preview
        </h2>

        <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
          This protected page is available
          for demo route testing.
          Full functionality will be
          implemented in a future phase.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2">

          <Construction
            size={15}
            className="text-amber-600"
          />

          <span className="text-xs font-semibold text-amber-700">
            {phase}
          </span>

        </div>

      </div>

    </section>
  );
}
