"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { UserMenu } from "../components/UserMenu";

export interface NavItem {
  href: string;
  label: string;
}

export interface HeaderSimpleProps {
  /** Navigation items */
  navItems: NavItem[];
  /** Brand display: short label for mobile, full label for desktop */
  brandShort: string;
  brandFull: string;
  /** Brand icon element (rendered in the icon box) */
  brandIcon?: ReactNode;
  /** Optional subtitle below brand name */
  brandSubtitle?: string;
  /** Accent color for active nav indicator (CSS oklch value) */
  accentColor?: string;
  /** Background class for header */
  bgClassName?: string;
  /** User menu component slot */
  userMenu?: ReactNode;
  /** Enable the course menu and use this destination for the course name. */
  courseHome?: string;
}

/**
 * Render a responsive header with brand, navigation, and optional user menu.
 * @param {HeaderSimpleProps} props - Navigation items, brand config, accent color, and user menu slot
 */
export function HeaderSimple({
  navItems,
  brandShort,
  brandFull,
  brandIcon,
  brandSubtitle,
  accentColor = "oklch(0.62 0.18 264)",
  bgClassName = "bg-slate-dark",
  userMenu,
  courseHome,
}: HeaderSimpleProps) {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!courseHome) return;
    const root = header.current;
    function dismiss(event?: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      root?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((panel) => {
        if (
          event instanceof MouseEvent &&
          event.target instanceof Element &&
          panel.contains(event.target) &&
          !event.target.closest("a,button")
        )
          return;
        panel.open = false;
        if (event instanceof KeyboardEvent) panel.querySelector("summary")?.focus();
      });
    }
    dismiss();
    document.addEventListener("click", dismiss, true);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("click", dismiss, true);
      document.removeEventListener("keydown", dismiss);
    };
  }, [pathname, courseHome]);

  return (
    <header
      ref={header}
      role="banner"
      className={`sticky top-0 z-50 w-full ${bgClassName} shadow-[0_1px_0_oklch(1_0_0/0.08)]`}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center gap-4 md:gap-6">
          <Link
            href={courseHome ?? "/"}
            className="flex items-center gap-3 shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            {brandIcon && (
              <div
                className="flex items-center justify-center w-8 h-8 rounded font-mono-num text-base font-bold text-white shrink-0"
                style={{ backgroundColor: accentColor.replace("0.62", "0.46") }}
                aria-hidden="true"
              >
                {brandIcon}
              </div>
            )}
            <div className="flex flex-col leading-tight">
              <span className="font-display font-semibold text-white text-base leading-tight">
                <span className="hidden sm:inline">{brandFull}</span>
                <span className="sm:hidden">{brandShort}</span>
              </span>
              {brandSubtitle && (
                <span className="hidden md:block font-mono-num text-[10px] tracking-wider text-white/40 mt-0.5">
                  {brandSubtitle}
                </span>
              )}
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-0.5 flex-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-2 text-sm font-body font-medium rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                    isActive ? "text-white" : "text-white/55 hover:text-white hover:bg-white/[0.07]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute bottom-1.5 left-3 right-3 h-0.5 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {courseHome && (
            <details className="group ml-auto md:hidden">
              <summary
                aria-label="Course menu"
                className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden"
              >
                <Menu aria-hidden="true" className="size-5 group-open:hidden" />
                <X aria-hidden="true" className="hidden size-5 group-open:block" />
              </summary>
              <nav
                aria-label="Course navigation"
                className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-popover px-4 py-2 text-popover-foreground shadow-md"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.href === pathname ? "page" : undefined}
                    className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 aria-[current=page]:bg-muted aria-[current=page]:font-bold"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </details>
          )}
          {userMenu && (
            <div
              className={
                courseHome
                  ? "flex items-center shrink-0"
                  : "ml-auto md:ml-0 flex items-center shrink-0"
              }
            >
              {userMenu}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

type CourseHeaderProps = Omit<HeaderSimpleProps, "userMenu" | "courseHome"> & {
  studentLink?: NavItem;
  settingsHref?: string | null;
};

/** Keep the course name, navigation and account menu on the same dashboard. */
export function CourseHeader({
  navItems,
  studentLink,
  settingsHref,
  bgClassName,
  ...brand
}: CourseHeaderProps) {
  const { profile } = useAuth();
  const role: string | undefined = profile?.role;
  const pathname = usePathname();
  const router = useRouter();
  const dashboard =
    role === "student"
      ? "/student/dashboard"
      : role === "parent"
        ? "/parent"
        : role === "teacher" || role === "admin"
          ? "/teacher/dashboard"
          : undefined;
  useEffect(() => {
    if (pathname === "/" && dashboard) router.replace(dashboard);
  }, [dashboard, pathname, router]);
  const links: NavItem[] = [
    dashboard ? { href: dashboard, label: "Dashboard" } : { href: "/", label: "Home" },
  ];
  if (role === "student" && studentLink) links.push(studentLink);
  return (
    <HeaderSimple
      {...brand}
      bgClassName={`${bgClassName ?? "bg-slate-dark"} text-white`}
      navItems={[...links, ...navItems]}
      courseHome={dashboard ?? "/"}
      userMenu={<UserMenu dashboardHref={dashboard} settingsHref={settingsHref} />}
    />
  );
}
