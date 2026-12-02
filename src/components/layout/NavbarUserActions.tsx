
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import { useAuth } from "@/hooks/useAuth";

import { routes } from "@/config/routes";

import NavbarWallet from
  "@/components/layout/NavbarWallet";

import NotificationDropdown from
  "@/components/layout/NotificationDropdown";

import ProfileDropdown from
  "@/components/layout/ProfileDropdown";

  import ParticipationModeSwitch from
  "@/components/layout/ParticipationModeSwitch";

type ActiveDropdown =
  | "notifications"
  | "profile"
  | null;

interface NavbarUserActionsProps {
  onDropdownOpen?: () => void;
  closeSignal?: number;
}

export default function NavbarUserActions({
  onDropdownOpen,
  closeSignal = 0,
}: NavbarUserActionsProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { user, logout } = useAuth();

  const [dropdown, setDropdown] =
    useState<{
      type: ActiveDropdown;
      pathname: string;
      signal: number;
    }>({
      type: null,
      pathname,
      signal: closeSignal,
    });

  const containerRef =
    useRef<HTMLDivElement>(null);

  const activeDropdown =
    dropdown.pathname === pathname &&
    dropdown.signal === closeSignal
      ? dropdown.type
      : null;

  const closeDropdown = () => {
    setDropdown({
      type: null,
      pathname,
      signal: closeSignal,
    });
  };

  const toggleDropdown = (
    type: Exclude<ActiveDropdown, null>
  ) => {
    const next =
      activeDropdown === type
        ? null
        : type;

    if (next) {
      onDropdownOpen?.();
    }

    setDropdown({
      type: next,
      pathname,
      signal: closeSignal,
    });
  };

  useEffect(() => {
    if (!activeDropdown) return;

    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      if (
        event.target instanceof Node &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setDropdown({
          type: null,
          pathname,
          signal: closeSignal,
        });
      }
    };

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        const expandedButton =
          containerRef.current?.querySelector<HTMLButtonElement>(
            'button[aria-expanded="true"]'
          );

        setDropdown({
          type: null,
          pathname,
          signal: closeSignal,
        });

        expandedButton?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    activeDropdown,
    pathname,
    closeSignal,
  ]);

const handleLogout = async () => {
  try {
    await logout();

    closeDropdown();

    router.replace(routes.home);
  } catch {
    window.alert(
      "Unable to logout securely. Please try again."
    );
  }
};

  if (!user) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="flex shrink-0 items-center gap-1.5 sm:gap-3"
    >


      <div className="hidden 2xl:block">
         <ParticipationModeSwitch variant="desktop" />
      </div>

      <NavbarWallet />

      <NotificationDropdown
        isOpen={
          activeDropdown === "notifications"
        }
        onToggle={() =>
          toggleDropdown("notifications")
        }
        onClose={closeDropdown}
      />

      <ProfileDropdown
        user={user}
        isOpen={
          activeDropdown === "profile"
        }
        onToggle={() =>
          toggleDropdown("profile")
        }
        onClose={closeDropdown}
        onLogout={handleLogout}
      />

    </div>
  );
}
