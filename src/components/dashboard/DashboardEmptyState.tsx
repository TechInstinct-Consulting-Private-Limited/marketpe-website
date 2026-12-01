
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface DashboardEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: DashboardEmptyStateProps) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] px-4 py-8 text-center">

      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE] text-[#00865D]">
        <Icon size={30} strokeWidth={1.6} />
      </div>

      <h3 className="text-base font-bold text-[#081C2C]">
        {title}
      </h3>

      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
        {description}
      </p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#E0F8EE] px-4 py-2 text-xs font-bold text-[#00865D] transition-colors hover:bg-[#C8F1E2]"
        >
          {actionLabel}
          <ArrowUpRight size={15} />
        </Link>
      )}

    </div>
  );
}
