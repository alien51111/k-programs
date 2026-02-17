"use client";

import { Menu, Search, Bell, CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/context";
import { cn } from "@/lib/utils";

interface HeaderProps {
    onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
    const { hijri, setHijri } = useApp();

    const today = new Date();
    const gregorianDate = today.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
    });
    const hijriDate = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(today);

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#2B2C2E] text-white backdrop-blur-xl px-4 md:px-6">
            {/* Left: Hamburger + Search */}
            <div className="flex items-center gap-3 flex-1">
                <button
                    onClick={onMenuToggle}
                    className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-accent transition-colors lg:hidden"
                >
                    <Menu className="h-5 w-5 text-muted-foreground" />
                </button>

                <div className="relative max-w-md flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search programs, events, people..."
                        className="pl-9 h-10 rounded-xl bg-[#3A3B3D] border-0 text-white placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-royal/30 transition-shadow"
                    />
                </div>
            </div>

            {/* Right: Date toggle + Notifications */}
            <div className="flex items-center gap-3">
                {/* Hijri / Gregorian toggle */}
                <button
                    onClick={() => setHijri(!hijri)}
                    className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
                >
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span className={cn(hijri && "font-arabic")}>
                        {hijri ? hijriDate : gregorianDate}
                    </span>
                </button>

                {/* Notifications */}
                <button className="relative flex h-10 w-10 items-center justify-center rounded-xl hover:bg-accent transition-colors">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <span className="absolute top-2 right-2.5 flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563EB]" />
                    </span>
                </button>
            </div>
        </header>
    );
}
