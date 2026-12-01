
"use client";

import {
  Bell,
  BellRing,
  X,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

interface NotificationDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export default function NotificationDropdown({
  isOpen,
  onToggle,
  onClose,
}: NotificationDropdownProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="sm:relative">

      <button
        type="button"
        onClick={onToggle}
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-controls="navbar-notifications"
        className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
          isOpen
            ? "border-[#00BF83] bg-[#E0F8EE] text-[#00865D]"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        <Bell size={21} />
      </button>

      <AnimatePresence>

        {isOpen && (
          <motion.section
            id="navbar-notifications"
            aria-label="Notifications"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : -8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -8,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.18,
            }}
            className="absolute right-3 top-[calc(100%+8px)] z-[70] w-[calc(100vw-24px)] max-w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:right-0 sm:top-[calc(100%+14px)] sm:w-[340px]"
          >

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

              <div>

                <h2 className="text-base font-bold text-[#081C2C]">
                  Notifications
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Stay updated with MarketPe
                </p>

              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close notifications"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>

            </div>

            <div className="flex min-h-[230px] flex-col items-center justify-center px-6 py-8 text-center">

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E0F8EE]">

                <BellRing
                  size={28}
                  strokeWidth={1.7}
                  className="text-[#00865D]"
                />

              </div>

              <h3 className="mt-5 text-sm font-bold text-[#081C2C]">
                You&apos;re all caught up!
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                You have no new notifications.
                Updates will appear here when available.
              </p>

            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-center">

              <span className="text-[11px] text-slate-500">
                Demo notifications preview
              </span>

            </div>

          </motion.section>
        )}

      </AnimatePresence>

    </div>
  );
}
