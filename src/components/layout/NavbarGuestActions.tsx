
import Link from "next/link";

import { routes } from "@/config/routes";

export default function NavbarGuestActions() {
  return (
    <div className="flex shrink-0 items-center gap-3">

      <Link
        href={routes.login}
        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#00BF83] px-4 text-xs font-bold text-[#00865D] transition-colors hover:bg-[#E0F8EE] sm:px-6"
      >
        LOG IN
      </Link>

      <Link
        href={routes.register}
        className="hidden min-h-[40px] items-center justify-center rounded-lg bg-[#00BF83] px-6 text-xs font-bold text-[#062B36] transition-colors hover:bg-[#00D695] sm:inline-flex"
      >
        REGISTER
      </Link>

    </div>
  );
}
