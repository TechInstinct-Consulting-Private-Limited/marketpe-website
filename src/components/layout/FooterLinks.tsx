
"use client";

import Link from "next/link";

import {
  Compass,
  FileText,
  ArrowUpRight,
} from "lucide-react";

import { footerSections } from "@/config/footer";

import { openSupport } from "@/lib/support";

interface FooterLinksProps {
  sectionTitle:
    | "Explore Platform"
    | "Legal Information";
}

export default function FooterLinks({
  sectionTitle,
}: FooterLinksProps) {
  const section = footerSections.find(
    (item) => item.title === sectionTitle
  );

  if (!section) {
    return null;
  }

  const isLegal =
    sectionTitle === "Legal Information";

  const Icon = isLegal ? FileText : Compass;

  const color = isLegal
    ? "#FFCB66"
    : "#00BF83";

  const linkClassName =
    "group flex w-full items-center justify-between gap-2 rounded-md text-left text-sm text-slate-300 transition-colors hover:text-[#00BF83] focus-visible:outline-2 focus-visible:outline-[#00BF83]";

  return (
    <nav
      aria-label={`Footer ${section.title}`}
      className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#121E2B] p-5 transition-colors hover:border-white/20 sm:p-6"
    >
      {/* Section Icon */}

      <div
        className="flex h-11 w-11 items-center justify-center rounded-xl border"
        style={{
          color,
          backgroundColor: `${color}15`,
          borderColor: `${color}20`,
        }}
      >
        <Icon
          size={23}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      {/* Section Heading */}

      <h3 className="mb-5 mt-4 text-base font-bold text-white">
        {section.title}
      </h3>

      {/* Navigation Links */}

      <ul className="flex flex-col gap-3.5">

        {section.links.map((link) => (
          <li key={link.label}>

            {link.comingSoon ? (
              <div className="flex flex-wrap items-center justify-between gap-2">

                <span className="text-sm text-slate-400">
                  {link.label}
                </span>

                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[9px] font-medium text-slate-400">
                  Soon
                </span>

              </div>
            ) : link.supportTopic ? (
              <button
                type="button"
                onClick={() =>
                  openSupport(link.supportTopic)
                }
                className={linkClassName}
              >
                {link.label}

                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-slate-500 group-hover:text-[#00BF83]"
                />
              </button>
            ) : link.href ? (
              <Link
                href={link.href}
                className={linkClassName}
              >
                {link.label}

                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#00BF83] motion-reduce:transform-none"
                />
              </Link>
            ) : null}

          </li>
        ))}

      </ul>
    </nav>
  );
}
