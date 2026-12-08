"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarBlank, Leaf, PencilSimple, Question, ShoppingBag, Timer, UserCircle, UsersThree } from "@phosphor-icons/react";
import { LogoutButton } from "@/app/(dashboard)/actions";
import { NotificationBell } from "@/components/layout/notification-bell";
import { SceneSwitcher } from "@/components/layout/scene-switcher";
import { AppAvatar } from "@/components/ui/app-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useOnboarding } from "@/components/onboarding/onboarding-provider";
import { cn } from "@/lib/utils";

interface TopNavProps {
  user: { id: string; name: string; email: string; image?: string | null };
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "沉浸", icon: Timer },
  { href: "/matters", label: "事项", icon: CalendarBlank },
  { href: "/social", label: "动态", icon: UsersThree },
  { href: "/shop", label: "商店", icon: ShoppingBag },
  { href: "/profile", label: "我的", icon: UserCircle },
] as const;

export function TopNav({ user }: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [avatarId, setAvatarId] = useState(user.image ?? null);
  const { startTour } = useOnboarding();

  useEffect(() => {
    const onAvatarChanged = (event: Event) => {
      const nextAvatar = (event as CustomEvent<string>).detail;
      if (nextAvatar) setAvatarId(nextAvatar);
    };
    window.addEventListener("avatar:changed", onAvatarChanged);
    return () => window.removeEventListener("avatar:changed", onAvatarChanged);
  }, []);

  const isActive = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  const userMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="打开用户菜单" className="flex items-center gap-2 rounded-full bg-white/7 p-1 backdrop-blur-sm transition-all hover:bg-white/12">
        <AppAvatar image={avatarId} name={user.name ?? "U"} size="sm" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-xl border border-white/10 bg-background/95 p-1 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center gap-3 px-3 py-3">
          <AppAvatar image={avatarId} name={user.name ?? "U"} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-white/45">{user.email}</p>
          </div>
        </div>
        <div className="mx-2 h-px bg-white/5" />
        <DropdownMenuItem onClick={() => router.push("/profile")} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-4 py-2 text-sm text-white/75 transition-colors focus:bg-white/6 focus:text-white hover:bg-white/6 hover:text-white">
          <PencilSimple className="size-4 text-primary" />
          编辑资料
        </DropdownMenuItem>
        <DropdownMenuItem onClick={startTour} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-4 py-2 text-sm text-white/75 transition-colors focus:bg-white/6 focus:text-white hover:bg-white/6 hover:text-white">
          <Question className="size-4 text-primary" />
          新手引导
        </DropdownMenuItem>
        <div className="mx-2 h-px bg-white/5" />
        <LogoutButton />
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <header className="dashboard-nav pointer-events-none sticky top-0 z-40 hidden w-full text-white lg:block">
        <div className="dashboard-nav__inner mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-8">
          <div className="atomic-nav pointer-events-auto flex items-center">
            <Link href="/dashboard" className="atomic-nav__brand flex shrink-0 items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Leaf className="size-4" weight="fill" />
              </span>
              <span className="whitespace-nowrap text-sm font-semibold">Tomato Time</span>
            </Link>
            <nav className="atomic-nav__links flex items-center justify-around gap-1" aria-label="主导航">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} className={cn("whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors", isActive(item.href) ? "bg-primary text-primary-foreground" : "text-white/58 hover:bg-white/10 hover:text-white")}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="dashboard-nav__tools pointer-events-auto flex items-center gap-1 rounded-full border border-white/12 bg-[var(--surface-nav-bg)] p-1.5 shadow-xl backdrop-blur-2xl">
            <SceneSwitcher />
            <NotificationBell />
            {userMenu}
          </div>
        </div>
      </header>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between px-4 text-white lg:hidden">
        <Link href="/dashboard" className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/18 p-1.5 pr-3 text-xs font-semibold shadow-xl backdrop-blur-2xl">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"><Leaf className="size-3.5" weight="fill" /></span>
          Tomato Time
        </Link>
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-black/18 p-1 shadow-xl backdrop-blur-2xl">
          <NotificationBell />
          <SceneSwitcher />
          {userMenu}
        </div>
      </header>

      <nav className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-2xl border border-white/15 bg-black/24 p-1.5 text-white shadow-2xl backdrop-blur-2xl lg:hidden" aria-label="手机底部导航">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className={cn("flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-colors", isActive(item.href) ? "bg-primary text-primary-foreground" : "text-white/62 hover:bg-white/10 hover:text-white")}>
            <item.icon className="size-5" weight={isActive(item.href) ? "fill" : "regular"} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
