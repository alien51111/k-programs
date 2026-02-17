"use client";

import { useState, useMemo } from "react";
import {
    Plus,
    Search,
    CalendarDays,
    Users,
    TrendingUp,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatsCard } from "@/components/stats-card";
import { ItemCard } from "@/components/item-card";
import { DetailSheet } from "@/components/detail-sheet";
import { CreatorDialog } from "@/components/creator-dialog";
import { EmptyState } from "@/components/empty-state";
import type { Event } from "@/lib/data";

export default function EventsPage() {
    const { state, dispatch } = useApp();
    const { programs, events } = state;

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [selected, setSelected] = useState<Event | null>(null);
    const [creating, setCreating] = useState(false);

    const filtered = useMemo(() => {
        return events.filter((e) => {
            const matchesSearch =
                e.name.toLowerCase().includes(search.toLowerCase()) ||
                e.description.toLowerCase().includes(search.toLowerCase());
            const matchesStatus =
                statusFilter === "all" || e.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [events, search, statusFilter]);

    const programMap = useMemo(
        () => Object.fromEntries(programs.map((p) => [p.id, p])),
        [programs]
    );

    const upcomingCount = events.filter((e) => e.status === "upcoming").length;
    const totalAttendees = events.reduce((s, e) => s + e.attendeeCount, 0);
    const avgAttendance =
        events.length > 0 ? Math.round(totalAttendees / events.length) : 0;

    const parentProgram = selected ? programMap[selected.programId] || null : null;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Events</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage individual events linked to your programs.
                    </p>
                </div>
                <Button
                    onClick={() => setCreating(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-500/20"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-5 sm:grid-cols-3">
                <StatsCard
                    label="Upcoming Events"
                    value={upcomingCount}
                    icon={CalendarDays}
                    iconColor="text-emerald-600"
                    iconBg="bg-emerald-500/10"
                />
                <StatsCard
                    label="Total Attendees"
                    value={totalAttendees.toLocaleString()}
                    icon={Users}
                    iconColor="text-[#2563EB]"
                    iconBg="bg-[#2563EB]/10"
                />
                <StatsCard
                    label="Avg. Attendance"
                    value={avgAttendance}
                    icon={TrendingUp}
                    iconColor="text-amber-600"
                    iconBg="bg-amber-500/10"
                />
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search events..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 rounded-xl bg-card border-border"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground"
                >
                    <option value="all">All Status</option>
                    <option value="draft">Draft</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            {/* Grid or Empty State */}
            {filtered.length === 0 ? (
                events.length === 0 ? (
                    <EmptyState
                        icon={CalendarDays}
                        title="No events yet"
                        description="Create your first event to start tracking attendance and engagement."
                        actionLabel="Create your first event"
                        onAction={() => setCreating(true)}
                    />
                ) : (
                    <EmptyState
                        icon={Search}
                        title="No matching events"
                        description="Try adjusting your search or filter criteria."
                    />
                )
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((evt) => (
                        <ItemCard
                            key={evt.id}
                            name={evt.name}
                            description={evt.description}
                            date={evt.date}
                            attendeeCount={evt.attendeeCount}
                            status={evt.status}
                            sponsors={evt.sponsors}
                            parentLabel={programMap[evt.programId]?.name}
                            onClick={() => setSelected(evt)}
                        />
                    ))}
                </div>
            )}

            {/* Detail Sheet */}
            <DetailSheet
                open={!!selected}
                onClose={() => setSelected(null)}
                item={selected}
                type="event"
                parentProgram={parentProgram}
            />

            {/* Creator Dialog */}
            <CreatorDialog
                open={creating}
                onClose={() => setCreating(false)}
                type="event"
                programs={programs}
                onCreateEvent={(e) =>
                    dispatch({ type: "ADD_EVENT", payload: e })
                }
            />
        </div>
    );
}
