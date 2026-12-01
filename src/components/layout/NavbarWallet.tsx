
import Link from "next/link";
import { Wallet, ChevronRight } from "lucide-react";
import { routes } from "@/config/routes";

export default function NavbarWallet() {
  return (
    <Link
      href={routes.wallet}
      aria-label="Open demo wallet, balance zero rupees"
      className="group flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D5F0E5] bg-[#EAF9F2] px-2 transition-colors hover:border-[#00BF83] hover:bg-[#E0F8EE] sm:h-11 sm:gap-3 sm:px-3"
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white sm:h-7 sm:w-7">
        <Wallet
          size={18}
          className="text-[#00865D]"
        />
      </div>

      <div className="hidden flex-col min-[480px]:flex">
        <span className="text-[10px] font-medium leading-tight text-[#00865D]">
          Demo Balance
        </span>

        <span className="text-sm font-bold leading-tight text-[#00865D]">
          ₹0.00
        </span>
      </div>

      <ChevronRight
        size={15}
        className="hidden text-[#00865D] xl:block"
      />
    </Link>
  );
}
