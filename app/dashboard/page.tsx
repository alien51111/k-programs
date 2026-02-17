"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
    Users,
    Briefcase,
    CalendarDays,
    TrendingUp,
    ArrowRight,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { formatDate } from "@/lib/hijri";
import { StatsCard } from "@/components/stats-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OverviewPage() {
    const { state, hijri } = useApp();
    const { programs, events, people } = state;

    // KPIs
    const totalAttendance = useMemo(
        () =>
            programs.reduce((s, p) => s + p.attendeeCount, 0) +
            events.reduce((s, e) => s + e.attendeeCount, 0),
        [programs, events]
    );

    const activePrograms = useMemo(
        () => programs.filter((p) => p.status === "live"),
        [programs]
    );

    const avgProgress = useMemo(() => {
        if (activePrograms.length === 0) return 0;
        return Math.round(
            activePrograms.reduce((s, p) => s + p.progress, 0) /
            activePrograms.length
        );
    }, [activePrograms]);

    // Month-over-month events
    const now = new Date();
    const thisMonth = events.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const lastMonth = events.filter((e) => {
        const d = new Date(e.date);
        const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
    }).length;
    const eventDelta = thisMonth - lastMonth;

    const latestPrograms = [...programs]
        .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
        .slice(0, 3);

    const latestEvents = [...events]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);

    const latestPeople = people.slice(-3).reverse();

    const statusStyles: Record<string, string> = {
        draft: "badge-draft",
        upcoming: "badge-upcoming",
        live: "badge-live",
        completed: "badge-completed",
    };

    return (
        <div className="space-y-8">
            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
                <p className="text-muted-foreground mt-1">
                    Your command center — monitor programs, events, and participants.
                </p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    label="Total Attendance"
                    value={totalAttendance.toLocaleString()}
                    icon={Users}
                    trend={`${people.length} registered contacts`}
                    trendUp
                />
                <StatsCard
                    label="Active Programs"
                    value={activePrograms.length}
                    icon={Briefcase}
                    progress={avgProgress}
                    iconColor="text-violet-600"
                    iconBg="bg-violet-500/10"
                />
                <StatsCard
                    label="Total Events"
                    value={events.length}
                    icon={CalendarDays}
                    trend={
                        eventDelta >= 0
                            ? `+${eventDelta} vs last month`
                            : `${eventDelta} vs last month`
                    }
                    trendUp={eventDelta >= 0}
                    iconColor="text-emerald-600"
                    iconBg="bg-emerald-500/10"
                />
                <StatsCard
                    label="This Month Events"
                    value={thisMonth}
                    icon={TrendingUp}
                    trend={`${lastMonth} last month`}
                    trendUp={thisMonth >= lastMonth}
                    iconColor="text-amber-600"
                    iconBg="bg-amber-500/10"
                />
            </div>

            {/* Recent 3 Hub */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Recent Programs */}
                <Card className="rounded-2xl border border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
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
                    <CardContent className="space-y-1">
                        {latestPrograms.map((prog) => (
                            <div
                                key={prog.id}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/10 shrink-0">
                                    <Briefcase className="h-4 w-4 text-[#2563EB]" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate">{prog.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDate(prog.startDate, hijri)} · {prog.attendeeCount}{" "}
                                        attendees
                                    </p>
                                </div>
                                <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize shrink-0 ${statusStyles[prog.status]}`}
                                >
                                    {prog.status}
                                </span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Recent Events */}
                <Card className="rounded-2xl border border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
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
                    <CardContent className="space-y-1">
                        {latestEvents.map((evt) => (
                            <div
                                key={evt.id}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 shrink-0">
                                    <CalendarDays className="h-4 w-4 text-emerald-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate">{evt.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDate(evt.date, hijri)} · {evt.attendeeCount}{" "}
                                        attendees
                                    </p>
                                </div>
                                <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize shrink-0 ${statusStyles[evt.status]}`}
                                >
                                    {evt.status}
                                </span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Recent People */}
                <Card className="rounded-2xl border border-border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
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
                    <CardContent className="space-y-1">
                        {latestPeople.map((person) => (
                            <div
                                key={person.id}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-xs font-bold text-white shrink-0">
                                    {person.name
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")
                                        .slice(0, 2)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate">{person.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {person.jobTitle} · {person.company}
                                    </p>
                                </div>
                                <Badge
                                    variant="secondary"
                                    className="text-[10px] shrink-0 rounded-md"
                                >
                                    {person.attendedPrograms.length +
                                        person.attendedEvents.length}{" "}
                                    activities
                                </Badge>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
