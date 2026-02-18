"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Briefcase,
    CalendarDays,
    Users,
    Settings,
    ChevronLeft,
    Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Programs", href: "/dashboard/programs", icon: Briefcase },
    { label: "Events", href: "/dashboard/events", icon: CalendarDays },
    { label: "Profiles", href: "/dashboard/people", icon: Users },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

interface SidebarProps {
    open: boolean;
    onToggle: () => void;
}

export function Sidebar({ open, onToggle }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* ═══════════════════════════════════
                Mobile Bottom Tab Bar
               ═══════════════════════════════════ */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
                {/* Top edge glow */}
                <div className="absolute -top-4 left-0 right-0 h-4 bg-gradient-to-t from-[#2B2C2E]/80 to-transparent pointer-events-none" />

                <div className="flex items-center bg-[#2B2C2E] border-t border-white/[0.08] backdrop-blur-xl overflow-x-auto scrollbar-hide mobile-safe-bottom">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === "/dashboard"
                                ? pathname === "/dashboard" || pathname === "/"
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-1 py-2.5 px-4 min-w-[72px] flex-1 transition-all",
                                    isActive
                                        ? "text-white"
                                        : "text-slate-500"
                                )}
                            >
                                {/* Active top indicator */}
                                <div
                                    className={cn(
                                        "absolute top-0 h-[2px] w-10 rounded-b-full transition-all",
                                        isActive
                                            ? "bg-[#2563EB]"
                                            : "bg-transparent"
                                    )}
                                />
                                <item.icon
                                    className={cn(
                                        "h-5 w-5 transition-colors",
                                        isActive ? "text-[#3B82F6]" : "text-slate-500"
                                    )}
                                />
                                <span
                                    className={cn(
                                        "text-[10px] font-medium leading-none transition-colors",
                                        isActive ? "text-white" : "text-slate-500"
                                    )}
                                >
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* ═══════════════════════════════════
                Desktop Sidebar (unchanged)
               ═══════════════════════════════════ */}
            <aside
                className={cn(
                    "hidden lg:flex h-full flex-col bg-[#2B2C2E] transition-all duration-300 ease-in-out relative",
                    open ? "w-64" : "w-[78px]"
                )}
            >
                {/* Logo area */}
                <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.08]">
                    <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-lg shadow-blue-500/20">
                            <Zap className="h-5 w-5" />
                        </div>
                        <span
                            className={cn(
                                "text-[15px] font-bold tracking-tight whitespace-nowrap text-white transition-opacity duration-200",
                                !open && "opacity-0 w-0"
                            )}
                        >
                            Pro <span className="text-[#3B82F6]">Manager</span>
                        </span>
                    </Link>
                    <button
                        onClick={onToggle}
                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/[0.08] transition-colors"
                    >
                        <ChevronLeft
                            className={cn(
                                "h-4 w-4 text-slate-400 transition-transform duration-300",
                                !open && "rotate-180"
                            )}
                        />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === "/dashboard"
                                ? pathname === "/dashboard" || pathname === "/"
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-[#2563EB]/15 text-white"
                                        : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                                )}
                            >
                                {/* Active indicator bar */}
                                {isActive && (
                                    <div className="absolute left-0 w-[3px] h-6 rounded-r-full bg-[#2563EB]" />
                                )}
                                <item.icon
                                    className={cn(
                                        "h-5 w-5 shrink-0 transition-colors",
                                        isActive
                                            ? "text-[#3B82F6]"
                                            : "text-slate-500 group-hover:text-slate-300"
                                    )}
                                />
                                <span
                                    className={cn(
                                        "whitespace-nowrap transition-opacity duration-200",
                                        !open && "opacity-0 w-0 overflow-hidden"
                                    )}
                                >
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom user section */}
                <div className="border-t border-white/[0.08] px-3 py-4">
                    <div
                        className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2 transition-opacity",
                            !open && "justify-center"
                        )}
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D4AF37] to-[#F5D77E] text-xs font-bold text-[#422006]">
                            A
                        </div>
                        <div
                            className={cn(
                                "overflow-hidden transition-opacity duration-200",
                                !open && "opacity-0 w-0"
                            )}
                        >
                            <p className="text-sm font-medium truncate text-white">
                                Admin User
                            </p>
                            <p className="text-xs truncate text-slate-500">
                                admin@programs.iq
                            </p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
