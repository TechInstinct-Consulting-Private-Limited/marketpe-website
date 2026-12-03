
import {
  Download,
  Smartphone,
  ShieldCheck,
  Compass,
  Share,
  PlusSquare,
} from "lucide-react";

import type {
  InstallationStep,
} from "@/config/app-download";

interface InstallationStepsProps {
  steps: readonly InstallationStep[];
}

const stepIcons = {
  download: Download,
  smartphone: Smartphone,
  shield: ShieldCheck,
  compass: Compass,
  share: Share,
  plus: PlusSquare,
};

export default function InstallationSteps({
  steps,
}: InstallationStepsProps) {
  return (
    <ol className="mt-7 flex flex-col gap-6">

      {steps.map((step, index) => {
        const Icon = stepIcons[step.icon];

        return (
          <li
            key={step.title}
            className="relative flex items-start gap-4"
          >

            {/* Connector */}

            {index !== steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-[-24px] left-[23px] top-12 w-px bg-emerald-100"
              />
            )}

            {/* Step Icon */}

            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-[#EAF9F3]">

              <Icon
                size={23}
                strokeWidth={1.8}
                className="text-[#059669]"
                aria-hidden="true"
              />

              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#059669] text-[10px] font-bold text-white"
              >
                {index + 1}
              </span>

            </div>

            {/* Step Content */}

            <div className="min-w-0 pt-0.5">

              <h3 className="text-base font-bold text-[#081C2C] sm:text-lg">
                {step.title}
              </h3>

              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                {step.description}
              </p>

            </div>

          </li>
        );
      })}

    </ol>
  );
}
