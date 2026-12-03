
import FooterBrand from
  "@/components/layout/FooterBrand";

import FooterHelpBanner from
  "@/components/layout/FooterHelpBanner";

import FooterLinks from
  "@/components/layout/FooterLinks";

import FooterAppDownload from
  "@/components/layout/FooterAppDownload";

import ResponsibleParticipation from
  "@/components/layout/ResponsibleParticipation";

import BackToTop from
  "@/components/common/BackToTop";

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="relative isolate w-full overflow-hidden border-t border-white/5 bg-[#080F19] text-white">

      {/* Background Glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[450px] w-[450px] rounded-full bg-[#00BF83]/5 blur-[120px]"
      />

      {/* Main Footer Container */}

      <div className="mx-auto w-full max-w-[1600px] px-3 pb-6 pt-8 sm:px-4 md:px-6 lg:px-8 lg:pt-10">

        {/* Bento Grid */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">

          {/* Brand Card */}

          <div className="min-w-0 sm:col-span-2 lg:col-span-8">

            <FooterBrand />

          </div>

          {/* Customer Support Card */}

          <div className="min-w-0 lg:col-span-4">

            <FooterHelpBanner />

          </div>

          {/* Explore Platform Card */}

          <div className="min-w-0 lg:col-span-4">

            <FooterLinks
              sectionTitle="Explore Platform"
            />

          </div>

          {/* Legal Information Card */}

          <div className="min-w-0 lg:col-span-4">

            <FooterLinks
              sectionTitle="Legal Information"
            />

          </div>

          {/* Responsible Participation Card */}

          <div className="min-w-0 lg:col-span-4">

            <ResponsibleParticipation />

          </div>

          {/* App Download Card */}

          <div className="min-w-0 sm:col-span-2 lg:col-span-12">

            <FooterAppDownload />

          </div>

        </div>

        {/* Footer Bottom */}

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pb-20 pt-6 sm:flex-row sm:items-center sm:pr-48">

          {/* Copyright */}

          <div>

            <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
              &copy; {currentYear} MarketPe.
              All rights reserved.
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              Explore. Predict. Progress.
            </p>

          </div>

          {/* Back to Top */}

          <BackToTop />

        </div>

      </div>

    </footer>
  );
}
