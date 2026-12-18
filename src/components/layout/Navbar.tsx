
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  Menu,
  X,
} from "lucide-react";

import BrandLogo from
  "@/components/common/BrandLogo";

import NavbarGuestActions from
  "@/components/layout/NavbarGuestActions";

  import ParticipationModeSwitch from
  "@/components/layout/ParticipationModeSwitch";

import NavbarUserActions from
  "@/components/layout/NavbarUserActions";

import MobileNavigation from
  "@/components/layout/MobileNavigation";

import {
  mainNavigation,
  isNavigationActive,
} from "@/config/navigation";

import { routes } from "@/config/routes";

import { useAuth } from "@/hooks/useAuth";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const {
    isAuthenticated,
    isLoading,
    user,
    logout,
  } = useAuth();

  const [mobileMenu, setMobileMenu] =
    useState({
      open: false,
      pathname,
    });

  const [closeSignal, setCloseSignal] =
    useState(0);

  const headerRef =
    useRef<HTMLElement>(null);

  const mobileToggleRef =
    useRef<HTMLButtonElement>(null);

  const isMobileMenuOpen =
    mobileMenu.open &&
    mobileMenu.pathname === pathname;

  const navigation = mainNavigation
    .filter(
      (item) =>
        !item.requiresAuth ||
        isAuthenticated
    )
    .map((item) => ({
      ...item,
      href: isAuthenticated
        ? item.authenticatedHref ?? item.href
        : item.href,
    }));

  const closeMobileMenu = () => {
    setMobileMenu({
      open: false,
      pathname,
    });
  };

  const toggleMobileMenu = () => {
    if (!isMobileMenuOpen) {
      setCloseSignal(
        (previous) => previous + 1
      );
    }

    setMobileMenu({
      open: !isMobileMenuOpen,
      pathname,
    });
  };

const handleLogout = async () => {
  try {
    await logout();

    closeMobileMenu();

    setCloseSignal(
      (previous) => previous + 1
    );

    router.replace(routes.home);
  } catch {
    window.alert(
      "Unable to logout securely. Please try again."
    );
  }
};

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setMobileMenu({
          open: false,
          pathname,
        });

        mobileToggleRef.current?.focus();
      }
    };

    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setMobileMenu({
          open: false,
          pathname,
        });
      }
    };

    const desktopMedia =
      window.matchMedia(
        "(min-width: 1280px)"
      );

    const handleResize = (
      event: MediaQueryListEvent
    ) => {
      if (event.matches) {
        setMobileMenu({
          open: false,
          pathname,
        });
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    desktopMedia.addEventListener(
      "change",
      handleResize
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      desktopMedia.removeEventListener(
        "change",
        handleResize
      );
    };
  }, [
    isMobileMenuOpen,
    pathname,
  ]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm"
    >

      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">

        {/* Brand Logo */}

        <div
          onClick={closeMobileMenu}
          className="min-w-0 shrink-0 origin-left scale-[0.72] min-[400px]:scale-90 sm:scale-100 max-[399px]:-mr-10 min-[400px]:max-sm:-mr-4"
        >
          <BrandLogo />
        </div>

        {/* Desktop Navigation */}

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center justify-center gap-5 xl:flex 2xl:gap-7"
        >

          {navigation.map((item) => {
            const active =
              isNavigationActive(
                pathname,
                item.href
              );

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={
                  active ? "page" : undefined
                }
                className={`relative flex h-[72px] shrink-0 items-center whitespace-nowrap text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#00865D]"
                    : "text-slate-700 hover:text-[#00865D]"
                }`}
              >

                {item.label}

                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-[#00BF83]"
                  />
                )}

              </Link>
            );
          })}

        </nav>

        {/* Authentication Actions */}

        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-3">

          {isLoading ? (

            /* Prevent Guest Button Flash */

            <div
              role="status"
              aria-label="Checking authentication"
              className="flex items-center gap-2"
            >

              <div className="h-10 w-16 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none sm:w-24" />

              <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100 motion-reduce:animate-none" />

            </div>

          ) : isAuthenticated && user ? (

            <NavbarUserActions
              onDropdownOpen={closeMobileMenu}
              closeSignal={closeSignal}
            />

          ) : (

            <NavbarGuestActions />

          )}

          {/* Mobile Menu Button */}

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={toggleMobileMenu}
            aria-label={
              isMobileMenuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="marketpe-mobile-navigation"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors xl:hidden ${
              isMobileMenuOpen
                ? "border-[#00BF83] bg-[#E0F8EE] text-[#00865D]"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >

            {isMobileMenuOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}

          </button>

        </div>

      </div>

      {/* Responsive Participation Mode Switch */}

        {!isLoading && isAuthenticated && user && (
          <div className="border-t border-slate-100 bg-white px-3 py-2 sm:px-6 lg:px-8 2xl:hidden">
            <div className="mx-auto max-w-[1440px]">
              <ParticipationModeSwitch variant="mobile" />
            </div>
          </div>
        )}

      {/* Mobile Navigation */}

      <MobileNavigation
        isOpen={isMobileMenuOpen}
        pathname={pathname}
        onClose={closeMobileMenu}
        onLogout={handleLogout}
      />

    </header>
  );
}
