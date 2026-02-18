"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    Mail,
    ChevronDown,
    Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Applicant, ApplicantStatus, Person, TimelineStep } from "@/lib/data";

const statusConfig: Record<ApplicantStatus, { label: string; icon: typeof CheckCircle2; class: string; color: string }> = {
    applied: { label: "Applied", icon: Clock, class: "badge-applied", color: "text-indigo-600" },
    waitlisted: { label: "Waitlisted", icon: AlertCircle, class: "badge-waitlisted", color: "text-amber-600" },
    approved: { label: "Approved", icon: CheckCircle2, class: "badge-approved", color: "text-emerald-600" },
    rejected: { label: "Rejected", icon: XCircle, class: "badge-rejected", color: "text-red-500" },
};

const statusFlow: ApplicantStatus[] = ["applied", "waitlisted", "approved"];

interface ParticipantStatusProps {
    applicants: Applicant[];
    people: Person[];
    timelineSteps: TimelineStep[];
    onStatusChange: (applicantId: string, newStatus: ApplicantStatus, stepId?: string) => void;
}

export function ParticipantStatus({
    applicants,
    people,
    timelineSteps,
    onStatusChange,
}: ParticipantStatusProps) {
    const [filterStatus, setFilterStatus] = useState<ApplicantStatus | "all">("all");
    const [search, setSearch] = useState("");
    const [notification, setNotification] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const personMap = useMemo(
        () => Object.fromEntries(people.map((p) => [p.id, p])),
        [people]
    );

    const stepMap = useMemo(
        () => Object.fromEntries(timelineSteps.map((s) => [s.id, s])),
        [timelineSteps]
    );

    const filteredApplicants = useMemo(() => {
        return applicants.filter((a) => {
            const person = personMap[a.personId];
            if (!person) return false;

            const matchesStatus = filterStatus === "all" || a.status === filterStatus;
            const matchesSearch =
                !search ||
                person.name.toLowerCase().includes(search.toLowerCase()) ||
                person.email.toLowerCase().includes(search.toLowerCase());

            return matchesStatus && matchesSearch;
        });
    }, [applicants, filterStatus, search, personMap]);

    const statusCounts = useMemo(() => {
        const counts: Record<string, number> = { all: applicants.length };
        for (const a of applicants) {
            counts[a.status] = (counts[a.status] || 0) + 1;
        }
        return counts;
    }, [applicants]);

    function handleStatusChange(applicantId: string, newStatus: ApplicantStatus) {
        onStatusChange(applicantId, newStatus);

        if (newStatus === "approved") {
            const applicant = applicants.find((a) => a.id === applicantId);
            const person = applicant ? personMap[applicant.personId] : null;
            if (person) {
                setNotification(`✅ Approval email & WhatsApp notification queued for ${person.name}`);
                setTimeout(() => setNotification(null), 4000);
            }
        }
    }

    function handleBulkApprove() {
        selectedIds.forEach((id) => {
            const app = applicants.find((a) => a.id === id);
            if (app && app.status !== "approved") {
                onStatusChange(id, "approved");
            }
        });
        setNotification(`✅ Bulk approval: ${selectedIds.size} participants notified via Email & WhatsApp`);
        setSelectedIds(new Set());
        setTimeout(() => setNotification(null), 4000);
    }

    function toggleSelect(id: string) {
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedIds(next);
    }

    function toggleSelectAll() {
        if (selectedIds.size === filteredApplicants.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredApplicants.map((a) => a.id)));
        }
    }

    return (
        <div className="space-y-4">
            {/* Notification Banner */}
            {notification && (
                <div className="toast-enter flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-sm font-medium">
                    <Mail className="h-4 w-4 shrink-0" />
                    {notification}
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
                {(["all", ...statusFlow, "rejected"] as const).map((status) => {
                    const count = statusCounts[status] || 0;
                    const isActive = filterStatus === status;
                    return (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                                isActive
                                    ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/20"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                            )}
                        >
                            {status === "all" ? "All" : statusConfig[status].label}
                            <span className={cn(
                                "inline-flex items-center justify-center h-4 min-w-[16px] rounded-full text-[10px] font-bold px-1",
                                isActive ? "bg-white/20 text-white" : "bg-background text-muted-foreground"
                            )}>
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search + Bulk Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search applicants..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 rounded-xl bg-card border-border"
                    />
                </div>
                {selectedIds.size > 0 && (
                    <Button
                        onClick={handleBulkApprove}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs"
                        size="sm"
                    >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                        Approve Selected ({selectedIds.size})
                    </Button>
                )}
            </div>

            {/* Table */}
            {filteredApplicants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted mb-3">
                        <AlertCircle className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">No applicants found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or search.</p>
                </div>
            ) : (
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="w-10">
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.size === filteredApplicants.length && filteredApplicants.length > 0}
                                            onChange={toggleSelectAll}
                                            className="rounded border-border"
                                        />
                                    </TableHead>
                                    <TableHead className="font-semibold">Name</TableHead>
                                    <TableHead className="font-semibold">Email</TableHead>
                                    <TableHead className="font-semibold">Current Step</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold w-[140px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredApplicants.map((app) => {
                                    const person = personMap[app.personId];
                                    if (!person) return null;
                                    const step = stepMap[app.currentStepId];
                                    const StatusIcon = statusConfig[app.status].icon;

                                    return (
                                        <TableRow key={app.id}>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(app.id)}
                                                    onChange={() => toggleSelect(app.id)}
                                                    className="rounded border-border"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-[10px] font-bold text-white shrink-0">
                                                        {person.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                                                    </div>
                                                    <span className="font-medium text-sm whitespace-nowrap">{person.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-sm">
                                                {person.email}
                                            </TableCell>
                                            <TableCell>
                                                {step ? (
                                                    <Badge variant="secondary" className="text-[10px] rounded-md">
                                                        {step.label}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn(
                                                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize",
                                                    statusConfig[app.status].class
                                                )}>
                                                    <StatusIcon className="h-3 w-3" />
                                                    {app.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="relative inline-block">
                                                    <select
                                                        value={app.status}
                                                        onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicantStatus)}
                                                        className="h-8 rounded-lg border border-border bg-card px-2 pr-6 text-xs text-foreground appearance-none cursor-pointer hover:border-[#2563EB]/30 transition-colors"
                                                    >
                                                        {statusFlow.map((s) => (
                                                            <option key={s} value={s}>
                                                                → {statusConfig[s].label}
                                                            </option>
                                                        ))}
                                                        <option value="rejected">→ Rejected</option>
                                                    </select>
                                                    <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            )}
        </div>
    );
}
