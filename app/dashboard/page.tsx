"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
    Users,
    Briefcase,
    CalendarDays,
    Clock,
    ArrowRight,
    Pencil,
    GitBranch,
    Megaphone,
    Mail,
    MessageCircle,
    TrendingUp,
    Activity,
    Plus,
    ChevronDown,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { formatDate } from "@/lib/hijri";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

// ── Sparkline SVG ───────────────────────────────
function MiniSparkline({
    data,
    color = "#2563EB",
    width = 100,
    height = 32,
}: {
    data: number[];
    color?: string;
    width?: number;
    height?: number;
}) {
    if (data.length < 2) return null;
    const min = Math.min(...data);
    const max = Math.max(...data) || 1;
    const range = max - min || 1;
    const step = width / (data.length - 1);

    const points = data
        .map((val, i) => {
            const x = i * step;
            const y = height - ((val - min) / range) * (height - 4) - 2;
            return `${x},${y}`;
        })
        .join(" ");

    const areaPoints = `0,${height} ${points} ${width},${height}`;

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
        >
            <defs>
                <linearGradient id={`sparkGrad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <polygon
                points={areaPoints}
                fill={`url(#sparkGrad-${color.replace("#", "")})`}
            />
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* End dot */}
            <circle
                cx={width}
                cy={
                    height -
                    ((data[data.length - 1] - min) / range) * (height - 4) -
                    2
                }
                r="3"
                fill={color}
            />
        </svg>
    );
}

// ── Skeleton Loader ─────────────────────────────
function SkeletonRow({ cols = 4 }: { cols?: number }) {
    return (
        <div className="flex items-center gap-3 p-3">
            {Array.from({ length: cols }).map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "skeleton h-4 rounded-md",
                        i === 0 ? "w-10 h-10 rounded-xl shrink-0" : "flex-1"
                    )}
                />
            ))}
        </div>
    );
}

function SkeletonKPICard() {
    return (
        <Card className="rounded-2xl border border-border shadow-sm">
            <CardContent className="p-5 space-y-3">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-8 w-16 rounded" />
                <div className="skeleton h-3 w-32 rounded" />
            </CardContent>
        </Card>
    );
}

// ── Status Styles ───────────────────────────────
const statusStyles: Record<string, string> = {
    draft: "badge-draft",
    upcoming: "badge-upcoming",
    live: "badge-live",
    completed: "badge-completed",
};

const personStatusLabels = ["Pending Review", "Approved", "Attended"] as const;
const personStatusStyles: Record<string, string> = {
    "Pending Review": "bg-amber-100 text-amber-700",
    Approved: "bg-emerald-100 text-emerald-700",
    Attended: "bg-blue-100 text-blue-700",
};

// ── Participant growth mock sparkline data ──────
const growthData6Mo = [1820, 2105, 2340, 2680, 3010, 3389];

export default function OverviewPage() {
    const { state, hijri } = useApp();
    const { programs, events, people, applicants } = state;
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);

    // Simulate data loading
    useEffect(() => {
        const t = setTimeout(() => setLoading(false), 600);
        return () => clearTimeout(t);
    }, []);

    // ── KPI computations ────────────────────────
    const totalParticipants = useMemo(() => {
        const uniqueIds = new Set<string>();
        for (const p of people) uniqueIds.add(p.id);
        return uniqueIds.size;
    }, [people]);

    const activePrograms = useMemo(
        () => programs.filter((p) => p.status === "live"),
        [programs]
    );

    const now = new Date();
    const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingCount = useMemo(() => {
        const upcomingEvents = events.filter((e) => {
            const d = new Date(e.date);
            return d >= now && d <= in7Days;
        });
        const upcomingPrograms = programs.filter((p) => {
            const d = new Date(p.startDate);
            return d >= now && d <= in7Days;
        });
        return upcomingEvents.length + upcomingPrograms.length;
    }, [events, programs, now, in7Days]);

    // ── Recent content (sorted by date) ─────────
    const recentPrograms = useMemo(
        () =>
            [...programs]
                .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                .slice(0, 5),
        [programs]
    );

    const recentEvents = useMemo(
        () =>
            [...events]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5),
        [events]
    );

    const recentPeople = useMemo(
        () => [...people].reverse().slice(0, 5),
        [people]
    );

    // ── Upcoming schedule (next 5 chronological) ─
    const upcomingSchedule = useMemo(() => {
        const items: { id: string; name: string; date: string; type: "program" | "event"; status: string }[] = [];
        for (const p of programs) {
            items.push({ id: p.id, name: p.name, date: p.startDate, type: "program", status: p.status });
        }
        for (const e of events) {
            items.push({ id: e.id, name: e.name, date: e.date, type: "event", status: e.status });
        }
        return items
            .filter((i) => new Date(i.date) >= new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 5);
    }, [programs, events, now]);

    // ── Person CRM status (derived from applicants) ─
    function getPersonStatus(personId: string): string {
        const apps = applicants.filter((a) => a.personId === personId);
        if (apps.length === 0) return "Pending Review";
        const hasApproved = apps.some((a) => a.status === "approved");
        if (hasApproved) return "Attended";
        const hasWaitlisted = apps.some((a) => a.status === "waitlisted");
        if (hasWaitlisted) return "Approved";
        return "Pending Review";
    }

    // ── Capacity bar for events ─────────────────
    function CapacityBar({ current, max }: { current: number; max: number }) {
        const pct = Math.min(100, (current / max) * 100);
        return (
            <div className="flex items-center gap-2 min-w-[120px]">
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                        className={cn(
                            "h-full rounded-full transition-all",
                            pct >= 90 ? "bg-emerald-500" : pct >= 60 ? "bg-[#2563EB]" : "bg-amber-400"
                        )}
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <span className="text-[11px] text-muted-foreground font-mono whitespace-nowrap">
                    {current}/{max}
                </span>
            </div>
        );
    }

    // ── Skeleton State ──────────────────────────
    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <div className="skeleton h-4 w-48 rounded" />
                        <div className="skeleton h-7 w-64 rounded" />
                    </div>
                    <div className="skeleton h-10 w-36 rounded-xl" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => <SkeletonKPICard key={i} />)}
                </div>
                <div className="grid gap-6 lg:grid-cols-5">
                    <div className="lg:col-span-3 space-y-6">
                        <Card className="rounded-2xl border border-border shadow-sm">
                            <CardContent className="p-5 space-y-3">
                                {[1, 2, 3, 4].map((i) => <SkeletonRow key={i} />)}
                            </CardContent>
                        </Card>
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="rounded-2xl border border-border shadow-sm">
                            <CardContent className="p-5 space-y-3">
                                {[1, 2, 3].map((i) => <SkeletonRow key={i} cols={3} />)}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    // ── Main Render ─────────────────────────────
    return (
        <div className="space-y-6">
            {/* ══ Header Row: Breadcrumb + Create New ══ */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                        <span>KAPITA Iraq</span>
                        <span>/</span>
                        <span className="text-foreground font-medium">Programs Dashboard</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Command Center
                    </h1>
                </div>

                {/* Create New dropdown */}
                <div className="relative">
                    <Button
                        onClick={() => setCreateOpen(!createOpen)}
                        className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl shadow-lg shadow-blue-500/20 gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Create New
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", createOpen && "rotate-180")} />
                    </Button>
                    {createOpen && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setCreateOpen(false)} />
                            <div className="absolute right-0 top-full mt-2 z-50 w-52 rounded-xl border border-border bg-card shadow-xl p-1.5 animate-in fade-in-0 slide-in-from-top-2">
                                <Link
                                    href="/dashboard/programs"
                                    onClick={() => setCreateOpen(false)}
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <Briefcase className="h-4 w-4 text-[#2563EB]" />
                                    New Program
                                </Link>
                                <Link
                                    href="/dashboard/events"
                                    onClick={() => setCreateOpen(false)}
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-muted transition-colors"
                                >
                                    <CalendarDays className="h-4 w-4 text-emerald-600" />
                                    New Event
                                </Link>
                                <Separator className="my-1" />
                                <button
                                    onClick={() => setCreateOpen(false)}
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-muted transition-colors w-full text-left"
                                >
                                    <Megaphone className="h-4 w-4 text-amber-500" />
                                    New Announcement
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ══ KPI Cards ══ */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Participants */}
                <Card className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow group">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Total Participants
                                </p>
                                <p className="text-3xl font-bold tracking-tight mt-1">
                                    {totalParticipants.toLocaleString()}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-medium">+12%</span>{" "}
                                    vs last quarter
                                </p>
                            </div>
                            <div className="mt-1">
                                <MiniSparkline data={growthData6Mo} color="#2563EB" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Active Programs */}
                <Card className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Active Programs
                                </p>
                                <p className="text-3xl font-bold tracking-tight mt-1">
                                    {activePrograms.length}
                                </p>
                                <Link
                                    href="/dashboard/programs"
                                    className="text-xs text-[#2563EB] font-medium hover:underline mt-1 inline-flex items-center gap-1"
                                >
                                    View all programs
                                    <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 group-hover:scale-110 transition-transform">
                                <Briefcase className="h-5 w-5 text-violet-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Total Events */}
                <Card className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Total Events
                                </p>
                                <p className="text-3xl font-bold tracking-tight mt-1">
                                    {events.length}
                                </p>
                                <Link
                                    href="/dashboard/events"
                                    className="text-xs text-emerald-600 font-medium hover:underline mt-1 inline-flex items-center gap-1"
                                >
                                    View all events
                                    <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                                <CalendarDays className="h-5 w-5 text-emerald-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Upcoming Activities */}
                <Card className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Upcoming (7 Days)
                                </p>
                                <p className="text-3xl font-bold tracking-tight mt-1">
                                    {upcomingCount}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                    <Activity className="h-3 w-3" />
                                    Programs + Events
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10">
                                <Clock className="h-5 w-5 text-amber-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ══ 2-Column Grid (60/40) ══ */}
            <div className="grid gap-6 lg:grid-cols-5">
                {/* ── Left Column (60%) ── */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Recent Programs Table */}
                    <Card className="rounded-2xl border border-border shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base font-semibold">
                                Recent Programs
                            </CardTitle>
                            <Link
                                href="/dashboard/programs"
                                className="flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                            >
                                Show More <ArrowRight className="h-3 w-3" />
                            </Link>
                        </CardHeader>
                        <CardContent className="px-0 pb-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="pl-6 font-semibold text-xs">Program Name</TableHead>
                                            <TableHead className="font-semibold text-xs">Date</TableHead>
                                            <TableHead className="font-semibold text-xs text-right">Attendees</TableHead>
                                            <TableHead className="font-semibold text-xs">Status</TableHead>
                                            <TableHead className="font-semibold text-xs pr-6 w-[100px]">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentPrograms.map((prog) => (
                                            <TableRow key={prog.id} className="hover:bg-muted/30">
                                                <TableCell className="pl-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]/10 shrink-0">
                                                            <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                                                        </div>
                                                        <span className="text-sm font-medium truncate max-w-[180px]">
                                                            {prog.name}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                                    {formatDate(prog.startDate, hijri)}
                                                </TableCell>
                                                <TableCell className="text-sm font-medium text-right tabular-nums">
                                                    {prog.attendeeCount}
                                                </TableCell>
                                                <TableCell>
                                                    <span
                                                        className={cn(
                                                            "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize",
                                                            statusStyles[prog.status]
                                                        )}
                                                    >
                                                        {prog.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="pr-6">
                                                    <div className="flex items-center gap-1">
                                                        <Link
                                                            href="/dashboard/programs"
                                                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <Link
                                                            href="/dashboard/programs"
                                                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                            title="Timeline"
                                                        >
                                                            <GitBranch className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <button
                                                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                            title="Announce"
                                                        >
                                                            <Megaphone className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Events Table */}
                    <Card className="rounded-2xl border border-border shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base font-semibold">
                                Recent Events
                            </CardTitle>
                            <Link
                                href="/dashboard/events"
                                className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
                            >
                                Show More <ArrowRight className="h-3 w-3" />
                            </Link>
                        </CardHeader>
                        <CardContent className="px-0 pb-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="pl-6 font-semibold text-xs">Event Name</TableHead>
                                            <TableHead className="font-semibold text-xs">Date</TableHead>
                                            <TableHead className="font-semibold text-xs">Capacity</TableHead>
                                            <TableHead className="font-semibold text-xs pr-6">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentEvents.map((evt) => {
                                            const capacityMax = Math.max(evt.attendeeCount, Math.ceil(evt.attendeeCount * 1.25));
                                            return (
                                                <TableRow key={evt.id} className="hover:bg-muted/30">
                                                    <TableCell className="pl-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 shrink-0">
                                                                <CalendarDays className="h-3.5 w-3.5 text-emerald-600" />
                                                            </div>
                                                            <span className="text-sm font-medium truncate max-w-[180px]">
                                                                {evt.name}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                                        {formatDate(evt.date, hijri)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <CapacityBar
                                                            current={evt.attendeeCount}
                                                            max={capacityMax}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="pr-6">
                                                        <span
                                                            className={cn(
                                                                "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize",
                                                                statusStyles[evt.status]
                                                            )}
                                                        >
                                                            {evt.status}
                                                        </span>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ── Right Column (40%) ── */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Recent People (CRM Quick-View) */}
                    <Card className="rounded-2xl border border-border shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base font-semibold">
                                Recent People
                            </CardTitle>
                            <Link
                                href="/dashboard/people"
                                className="flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline"
                            >
                                Show More <ArrowRight className="h-3 w-3" />
                            </Link>
                        </CardHeader>
                        <CardContent className="space-y-1 px-3 pb-3">
                            {recentPeople.map((person) => {
                                const status = getPersonStatus(person.id);
                                return (
                                    <div
                                        key={person.id}
                                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors group"
                                    >
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-[10px] font-bold text-white shrink-0">
                                            {person.name
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")
                                                .slice(0, 2)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium truncate">
                                                {person.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {person.jobTitle} · {person.company}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {/* Quick contact */}
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <a
                                                    href={`mailto:${person.email}`}
                                                    className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-[#2563EB] transition-colors"
                                                    title="Email"
                                                >
                                                    <Mail className="h-3.5 w-3.5" />
                                                </a>
                                                <a
                                                    href={`https://wa.me/${person.phone.replace(/\D/g, "")}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-emerald-600 transition-colors"
                                                    title="WhatsApp"
                                                >
                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                </a>
                                            </div>
                                            <span
                                                className={cn(
                                                    "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap",
                                                    personStatusStyles[status]
                                                )}
                                            >
                                                {status}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Upcoming Schedule Widget */}
                    <Card className="rounded-2xl border border-border shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                Upcoming Schedule
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 pb-4">
                            {upcomingSchedule.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-muted-foreground">
                                        No upcoming activities
                                    </p>
                                </div>
                            ) : (
                                <div className="relative space-y-0">
                                    {upcomingSchedule.map((item, index) => {
                                        const isLast = index === upcomingSchedule.length - 1;
                                        const dateObj = new Date(item.date);
                                        const isToday =
                                            dateObj.toDateString() === now.toDateString();
                                        const isTomorrow =
                                            dateObj.toDateString() ===
                                            new Date(now.getTime() + 86400000).toDateString();

                                        return (
                                            <div key={item.id} className="relative flex gap-3">
                                                {/* Timeline dot + connector */}
                                                <div className="flex flex-col items-center pt-1.5">
                                                    <div
                                                        className={cn(
                                                            "flex h-6 w-6 items-center justify-center rounded-full border-2 shrink-0",
                                                            item.type === "program"
                                                                ? "border-[#2563EB] bg-[#2563EB]/10"
                                                                : "border-emerald-500 bg-emerald-500/10"
                                                        )}
                                                    >
                                                        {item.type === "program" ? (
                                                            <Briefcase className="h-2.5 w-2.5 text-[#2563EB]" />
                                                        ) : (
                                                            <CalendarDays className="h-2.5 w-2.5 text-emerald-600" />
                                                        )}
                                                    </div>
                                                    {!isLast && (
                                                        <div className="w-0.5 flex-1 min-h-[16px] bg-border" />
                                                    )}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 pb-4">
                                                    <p className="text-sm font-medium truncate">
                                                        {item.name}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[11px] text-muted-foreground">
                                                            {isToday
                                                                ? "Today"
                                                                : isTomorrow
                                                                    ? "Tomorrow"
                                                                    : formatDate(item.date, hijri)}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                "inline-flex items-center px-1.5 py-0 rounded text-[9px] font-medium capitalize",
                                                                item.type === "program"
                                                                    ? "bg-[#2563EB]/10 text-[#2563EB]"
                                                                    : "bg-emerald-500/10 text-emerald-600"
                                                            )}
                                                        >
                                                            {item.type}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
