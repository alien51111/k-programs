"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Briefcase, Award, Users } from "lucide-react";
import { useApp } from "@/lib/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatsCard } from "@/components/stats-card";
import { ItemCard } from "@/components/item-card";
import { DetailSheet } from "@/components/detail-sheet";
import { CreatorDialog } from "@/components/creator-dialog";
import { EmptyState } from "@/components/empty-state";
import type { Program } from "@/lib/data";

export default function ProgramsPage() {
    const { state, dispatch } = useApp();
    const { programs, events } = state;

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [selected, setSelected] = useState<Program | null>(null);
    const [creating, setCreating] = useState(false);

    const filtered = useMemo(() => {
        return programs.filter((p) => {
            const matchesSearch =
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.description.toLowerCase().includes(search.toLowerCase());
            const matchesStatus =
                statusFilter === "all" || p.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [programs, search, statusFilter]);

    const activeCount = programs.filter((p) => p.status === "live").length;
    const completionRate =
        programs.length > 0
            ? Math.round(
                (programs.filter((p) => p.status === "completed").length /
                    programs.length) *
                100
            )
            : 0;
    const totalSponsors = new Set(
        programs.flatMap((p) => p.sponsors.map((s) => s.name))
    ).size;

    const childEventsForSelected = selected
        ? events.filter((e) => e.programId === selected.id)
        : [];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Programs</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage and track all your professional programs.
                    </p>
                </div>
                <Button
                    onClick={() => setCreating(true)}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl shadow-lg shadow-blue-500/20"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Program
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-5 sm:grid-cols-3">
                <StatsCard
                    label="Active Programs"
                    value={activeCount}
                    icon={Briefcase}
                />
                <StatsCard
                    label="Completion Rate"
                    value={`${completionRate}%`}
                    icon={Award}
                    iconColor="text-emerald-600"
                    iconBg="bg-emerald-500/10"
                />
                <StatsCard
                    label="Total Sponsors"
                    value={totalSponsors}
                    icon={Users}
                    iconColor="text-violet-600"
                    iconBg="bg-violet-500/10"
                />
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search programs..."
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
                programs.length === 0 ? (
                    <EmptyState
                        icon={Briefcase}
                        title="No programs yet"
                        description="Create your first program to start managing events, sponsors, and participants."
                        actionLabel="Create your first program"
                        onAction={() => setCreating(true)}
                    />
                ) : (
                    <EmptyState
                        icon={Search}
                        title="No matching programs"
                        description="Try adjusting your search or filter criteria."
                    />
                )
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((prog) => (
                        <ItemCard
                            key={prog.id}
                            name={prog.name}
                            description={prog.description}
                            date={prog.startDate}
                            attendeeCount={prog.attendeeCount}
                            status={prog.status}
                            sponsors={prog.sponsors}
                            progress={prog.progress}
                            onClick={() => setSelected(prog)}
                        />
                    ))}
                </div>
            )}

            {/* Detail Sheet */}
            <DetailSheet
                open={!!selected}
                onClose={() => setSelected(null)}
                item={selected}
                type="program"
                childEvents={childEventsForSelected}
            />

            {/* Creator Dialog */}
            <CreatorDialog
                open={creating}
                onClose={() => setCreating(false)}
                type="program"
                onCreateProgram={(p) =>
                    dispatch({ type: "ADD_PROGRAM", payload: p })
                }
            />
        </div>
    );
}
