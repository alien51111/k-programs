"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
    Plus, Search, Briefcase, AlertTriangle, Users, ChevronRight, X,
    LayoutList, GitBranch, UserCheck, Shield, Pencil, Clock, Mail,
    MessageCircle, CalendarDays, ClipboardList, Filter, SlidersHorizontal,
    CheckCircle2, Send, UserPlus, Trash2, KeyRound, Eye, EyeOff, Copy,
    ClipboardCheck, Megaphone, Share2, TrendingUp, PieChart,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TimelineBuilder } from "@/components/timeline-builder";
import { ParticipantStatus } from "@/components/participant-status";
import { CreatorDialog } from "@/components/creator-dialog";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";
import { generateTempPassword } from "@/lib/data";
import type { Program, ApplicantStatus, Collaborator } from "@/lib/data";

/* ── Status config ─────────────────────────────── */
const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string; lightBg: string; lightText: string }> = {
    live: { label: "Live", bg: "bg-emerald-500/15", text: "text-emerald-400", dot: "bg-emerald-400", lightBg: "bg-emerald-50", lightText: "text-emerald-700" },
    upcoming: { label: "Upcoming", bg: "bg-blue-500/15", text: "text-blue-400", dot: "bg-blue-400", lightBg: "bg-blue-50", lightText: "text-blue-700" },
    completed: { label: "Completed", bg: "bg-slate-500/15", text: "text-slate-400", dot: "bg-slate-400", lightBg: "bg-gray-100", lightText: "text-gray-600" },
    draft: { label: "Draft", bg: "bg-amber-500/15", text: "text-amber-400", dot: "bg-amber-400", lightBg: "bg-amber-50", lightText: "text-amber-700" },
};

const pillFilters = ["all", "live", "upcoming", "completed", "draft"] as const;

/* ── Kanban column definitions ─────────────────── */
const kanbanColumns = [
    { key: "registration", label: "Registration", emoji: "📝", statuses: ["applied"] as ApplicantStatus[] },
    { key: "filtration", label: "Filtration", emoji: "🔍", statuses: ["applied"] as ApplicantStatus[] },
    { key: "waitlist", label: "Waitlist", emoji: "⏳", statuses: ["waitlisted"] as ApplicantStatus[] },
    { key: "sessions", label: "Sessions", emoji: "📅", statuses: ["approved"] as ApplicantStatus[] },
    { key: "completion", label: "Completion", emoji: "🎓", statuses: ["approved"] as ApplicantStatus[] },
];

/* ── Circular Progress SVG ───────────────────────── */
function CircularProgress({ value, size = 48, strokeWidth = 4 }: { value: number; size?: number; strokeWidth?: number }) {
    const r = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * r;
    const offset = circumference - (value / 100) * circumference;
    const color = value === 100 ? "#22c55e" : value >= 50 ? "#2563EB" : value > 0 ? "#f59e0b" : "#475569";
    return (
        <svg width={size} height={size} className="shrink-0 -rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-white/[0.06]" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
            <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central" className="fill-white text-[11px] font-bold rotate-90 origin-center">{value}%</text>
        </svg>
    );
}

/* ── Mini Line Chart ─────────────────────────────── */
function MiniLineChart() {
    const points = [12, 28, 22, 45, 38, 56, 52, 68, 75, 82, 78, 92];
    const w = 240, h = 100, px = 8, py = 8;
    const maxY = Math.max(...points);
    const coords = points.map((v, i) => ({
        x: px + (i / (points.length - 1)) * (w - px * 2),
        y: py + (1 - v / maxY) * (h - py * 2),
    }));
    const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24">
            <defs><linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#2563EB" /><stop offset="100%" stopColor="#7C3AED" /></linearGradient></defs>
            <path d={d} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="chart-line" />
            {coords.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="3" fill="#2563EB" className="opacity-0 hover:opacity-100 transition-opacity" />)}
        </svg>
    );
}

/* ── Mini Donut Chart ────────────────────────────── */
function MiniDonut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
    const total = segments.reduce((s, seg) => s + seg.value, 0);
    const r = 40, cx = 50, cy = 50, sw = 12;
    const circumference = 2 * Math.PI * r;
    let cumulative = 0;
    return (
        <svg viewBox="0 0 100 100" className="w-28 h-28 mx-auto">
            {segments.map((seg, i) => {
                const pct = seg.value / total;
                const dashLength = pct * circumference;
                const offset = cumulative * circumference;
                cumulative += pct;
                return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={sw} strokeDasharray={`${dashLength} ${circumference - dashLength}`} strokeDashoffset={-offset} strokeLinecap="round" className="transition-all duration-500" style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />;
            })}
            <text x={cx} y={cy - 4} textAnchor="middle" className="fill-[#111827] text-[13px] font-bold">{total}</text>
            <text x={cx} y={cy + 10} textAnchor="middle" className="fill-[#9ca3af] text-[7px]">TOTAL</text>
        </svg>
    );
}

/* ── Pipeline Preview (Card) ─────────────────────── */
function PipelinePreview({ program, applicantCounts }: { program: Program; applicantCounts: { reg: number; filter: number; sessions: number; assign: number } }) {
    const stages = [
        { key: "registration", emoji: "📝", label: "Reg", count: `${applicantCounts.reg}/${program.capacity}`, enabled: program.enabledStages.registration },
        { key: "filtration", emoji: "🔍", label: "Filter", count: applicantCounts.filter, enabled: program.enabledStages.filtration },
        { key: "sessions", emoji: "📅", label: "Sessions", count: `${program.timelineSteps.filter(s => s.label.toLowerCase().includes("session") || s.label.toLowerCase().includes("training") || s.label.toLowerCase().includes("program") || s.label.toLowerCase().includes("incubat")).length || Math.ceil(applicantCounts.sessions)}`, enabled: program.enabledStages.sessions },
        { key: "assignment", emoji: "📊", label: "Assign", count: `${applicantCounts.assign}/${applicantCounts.reg || 1}`, enabled: program.enabledStages.assignment },
    ];
    return (
        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 overflow-x-auto scrollbar-hide">
            {stages.filter(s => s.enabled).map((stage, i, arr) => (
                <span key={stage.key} className="flex items-center gap-1 whitespace-nowrap">
                    <span>{stage.emoji}</span>
                    <span>{stage.label}: <span className="text-white/80">{stage.count}</span></span>
                    {i < arr.length - 1 && <span className="text-white/20 mx-0.5">│</span>}
                </span>
            ))}
        </div>
    );
}

/* ── Toast ────────────────────────────────────────── */
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
    useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
    return (
        <div className="fixed bottom-24 lg:bottom-8 right-4 z-[70] flex items-center gap-3 bg-emerald-500/90 backdrop-blur-xl text-white px-5 py-3 rounded-2xl shadow-2xl shadow-emerald-500/30 toast-enter">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span className="text-sm font-medium">{message}</span>
            <button onClick={onClose} className="ml-2 hover:bg-white/20 rounded-lg p-0.5 transition-colors"><X className="h-3.5 w-3.5" /></button>
        </div>
    );
}

type DetailTab = "overview" | "timeline" | "participants" | "collaborators";
const detailTabDefs: { key: DetailTab; label: string; icon: typeof LayoutList }[] = [
    { key: "overview", label: "Overview", icon: LayoutList },
    { key: "timeline", label: "Timeline", icon: GitBranch },
    { key: "participants", label: "Participants", icon: UserCheck },
    { key: "collaborators", label: "Collaborators", icon: Shield },
];

// ═══════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════
export default function ProgramsPage() {
    const { state, dispatch } = useApp();
    const { programs, events, applicants, people, accounts } = state;

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [creating, setCreating] = useState(false);
    const [hoveredCard, setHoveredCard] = useState<string | null>(null);

    // Workspace state
    const [drawerProgram, setDrawerProgram] = useState<string | null>(null);
    const [drawerTab, setDrawerTab] = useState<DetailTab>("overview");
    const [toastMsg, setToastMsg] = useState<string | null>(null);
    const [participantSearch, setParticipantSearch] = useState("");
    const [grantAccessOpen, setGrantAccessOpen] = useState(false);

    // Credential card state
    const [credentialCard, setCredentialCard] = useState<{ applicantId: string; email: string; password: string } | null>(null);
    const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(new Set());
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Notify modal state
    const [notifyModal, setNotifyModal] = useState<{ applicantId: string; name: string } | null>(null);
    const [notifyChannel, setNotifyChannel] = useState<"email" | "whatsapp">("email");

    const currentProgram = drawerProgram ? programs.find(p => p.id === drawerProgram) ?? null : null;

    // ── KPIs ─────────────────────────────────────
    const activeCount = programs.filter(p => p.status === "live").length;
    const pendingReview = applicants.filter(a => a.status === "applied").length;
    const totalSponsors = new Set(programs.flatMap(p => p.sponsors.map(s => s.name))).size;

    // ── Filtering ────────────────────────────────
    const filtered = useMemo(() => {
        return programs.filter(p => {
            const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sponsors.some(s => s.name.toLowerCase().includes(search.toLowerCase()));
            const matchStatus = statusFilter === "all" || p.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [programs, search, statusFilter]);

    function getApplicantCounts(progId: string) {
        const progApps = applicants.filter(a => a.programId === progId);
        return {
            reg: progApps.filter(a => a.status === "applied" || a.status === "waitlisted").length + progApps.filter(a => a.status === "approved").length,
            filter: progApps.filter(a => a.status === "waitlisted").length,
            sessions: progApps.filter(a => a.status === "approved").length,
            assign: progApps.filter(a => a.status === "approved" && a.currentStepId.includes("assign")).length,
        };
    }

    // ── Drawer handlers ──────────────────────────
    function openDrawer(prog: Program) { setDrawerProgram(prog.id); setDrawerTab("overview"); }
    function closeDrawer() { setDrawerProgram(null); setGrantAccessOpen(false); setParticipantSearch(""); setCredentialCard(null); setNotifyModal(null); }

    function handleTimelineChange(newSteps: Program["timelineSteps"]) {
        if (!currentProgram) return;
        dispatch({ type: "UPDATE_PROGRAM", payload: { ...currentProgram, timelineSteps: newSteps } });
    }

    function handleApplicantStatusChange(applicantId: string, newStatus: ApplicantStatus, stepId?: string) {
        dispatch({ type: "UPDATE_APPLICANT_STATUS", payload: { id: applicantId, status: newStatus, stepId } });
        if (newStatus === "approved") {
            const app = applicants.find(a => a.id === applicantId);
            const person = app ? people.find(p => p.id === app.personId) : null;
            const tempPwd = generateTempPassword();
            setCredentialCard({ applicantId, email: person?.email ?? "unknown", password: tempPwd });
            setToastMsg("✅ User Approved: Sending credentials via Email & WhatsApp...");
        }
    }

    const handleToastClose = useCallback(() => setToastMsg(null), []);

    function handleAddCollaborator(accountId: string, role: "admin" | "moderator") {
        if (!currentProgram) return;
        const newCollab: Collaborator = { id: `collab-${Date.now()}`, accountId, role, grantedAt: new Date().toISOString() };
        dispatch({ type: "UPDATE_PROGRAM", payload: { ...currentProgram, collaborators: [...currentProgram.collaborators, newCollab] } });
        setGrantAccessOpen(false);
    }

    function handleRemoveCollaborator(collabId: string) {
        if (!currentProgram) return;
        dispatch({ type: "UPDATE_PROGRAM", payload: { ...currentProgram, collaborators: currentProgram.collaborators.filter(c => c.id !== collabId) } });
    }

    // ── Derived data ─────────────────────────────
    const drawerApplicants = currentProgram ? applicants.filter(a => a.programId === currentProgram.id) : [];
    const drawerEvents = currentProgram ? events.filter(e => e.programId === currentProgram.id) : [];
    const participantsFiltered = useMemo(() => {
        if (!participantSearch) return drawerApplicants;
        return drawerApplicants.filter(a => {
            const person = people.find(p => p.id === a.personId);
            return person?.name.toLowerCase().includes(participantSearch.toLowerCase()) || person?.email.toLowerCase().includes(participantSearch.toLowerCase());
        });
    }, [drawerApplicants, participantSearch, people]);

    // Fake scores for kanban cards
    function getApplicantScore(id: string) {
        const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
        return 60 + (hash % 35);
    }

    // ═══════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════
    return (
        <>
            <div className="space-y-6">
                {/* ── Portfolio Header ── */}
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Programs Portfolio</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Lifecycle management for all program assets.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Search name or sponsor…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 w-56 rounded-xl bg-card border-border text-sm" />
                        </div>
                        <Button onClick={() => setCreating(true)} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl shadow-lg shadow-blue-500/20 h-9 gap-2">
                            <Plus className="h-4 w-4" />
                            New Program
                        </Button>
                    </div>
                </div>

                {/* ── KPI Bar ── */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    {[
                        { label: "Total Programs", value: programs.length, icon: Briefcase, iconColor: "text-blue-500", iconBg: "bg-blue-500/10" },
                        { label: "Active Programs", value: activeCount, icon: CheckCircle2, iconColor: "text-emerald-500", iconBg: "bg-emerald-500/10" },
                        { label: "Pending Review", value: pendingReview, icon: AlertTriangle, iconColor: "text-amber-500", iconBg: "bg-amber-500/10", alert: pendingReview > 0 },
                        { label: "Total Sponsors", value: totalSponsors, icon: Users, iconColor: "text-violet-500", iconBg: "bg-violet-500/10" },
                    ].map(kpi => (
                        <div key={kpi.label} className={cn("rounded-2xl border bg-card p-4 shadow-sm transition-all", kpi.alert ? "border-amber-500/30 ring-1 ring-amber-500/20" : "border-border")}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{kpi.label}</span>
                                <div className={cn("flex items-center justify-center h-8 w-8 rounded-xl", kpi.iconBg)}><kpi.icon className={cn("h-4 w-4", kpi.iconColor)} /></div>
                            </div>
                            <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
                            {kpi.alert && <p className="text-xs text-amber-400 mt-1 font-medium">⚠ Applications need review</p>}
                        </div>
                    ))}
                </div>

                {/* ── Pill Filters ── */}
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
                    {pillFilters.map(f => (
                        <button key={f} onClick={() => setStatusFilter(f)} className={cn(
                            "px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-all whitespace-nowrap",
                            statusFilter === f ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/25" : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]"
                        )}>{f === "all" ? "All Programs" : f}</button>
                    ))}
                </div>

                {/* ── Card Grid ── */}
                {filtered.length === 0 ? (
                    programs.length === 0 ? (
                        <EmptyState icon={Briefcase} title="No programs yet" description="Create your first program to start managing events, sponsors, and participants." actionLabel="Create your first program" onAction={() => setCreating(true)} />
                    ) : (
                        <EmptyState icon={Search} title="No matching programs" description="Try adjusting your search or filter criteria." />
                    )
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {filtered.map(prog => {
                            const sc = statusConfig[prog.status];
                            const counts = getApplicantCounts(prog.id);
                            const isHovered = hoveredCard === prog.id;
                            return (
                                <div key={prog.id} onMouseEnter={() => setHoveredCard(prog.id)} onMouseLeave={() => setHoveredCard(null)} onClick={() => openDrawer(prog)}
                                    className="group relative rounded-2xl border border-white/[0.06] bg-card p-5 shadow-sm cursor-pointer transition-all duration-200 hover:border-white/[0.12] hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5">
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-sm font-semibold truncate">{prog.name}</h3>
                                            <span className={cn("inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider", sc.bg, sc.text)}>
                                                <span className={cn("w-1.5 h-1.5 rounded-full", sc.dot)} />{sc.label}
                                            </span>
                                        </div>
                                        <CircularProgress value={prog.progress} />
                                    </div>
                                    <div className="mb-3 py-2 px-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                                        <PipelinePreview program={prog} applicantCounts={counts} />
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {prog.leadTrainer && <span className="flex items-center gap-1 truncate"><UserCheck className="h-3 w-3 shrink-0" /><span className="truncate">{prog.leadTrainer}</span></span>}
                                            <span className="flex items-center gap-1 whitespace-nowrap"><CalendarDays className="h-3 w-3 shrink-0" />{new Date(prog.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {new Date(prog.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                                        </div>
                                        {prog.sponsors.length > 0 && (
                                            <div className="flex -space-x-1.5 shrink-0">
                                                {prog.sponsors.slice(0, 3).map(s => <div key={s.name} className="flex items-center justify-center h-5 w-5 rounded-full bg-white/[0.08] border border-white/[0.06] text-[7px] font-bold uppercase" title={s.name}>{s.name.slice(0, 2)}</div>)}
                                                {prog.sponsors.length > 3 && <div className="flex items-center justify-center h-5 w-5 rounded-full bg-white/[0.08] border border-white/[0.06] text-[7px] font-bold">+{prog.sponsors.length - 3}</div>}
                                            </div>
                                        )}
                                    </div>
                                    <div className={cn("absolute top-3 right-3 flex items-center gap-1 transition-all duration-200", isHovered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none")}>
                                        {[
                                            { icon: Pencil, label: "Edit", action: (e: React.MouseEvent) => { e.stopPropagation(); openDrawer(prog); setDrawerTab("overview"); } },
                                            { icon: Clock, label: "Timeline", action: (e: React.MouseEvent) => { e.stopPropagation(); openDrawer(prog); setDrawerTab("timeline"); } },
                                            { icon: Mail, label: "Email", action: (e: React.MouseEvent) => { e.stopPropagation(); setToastMsg("📧 Email blast queued"); } },
                                            { icon: Users, label: "Participants", action: (e: React.MouseEvent) => { e.stopPropagation(); openDrawer(prog); setDrawerTab("participants"); } },
                                        ].map(btn => (
                                            <button key={btn.label} onClick={btn.action} title={btn.label} className="flex items-center justify-center h-7 w-7 rounded-lg bg-white/[0.08] hover:bg-[#2563EB]/80 text-slate-400 hover:text-white transition-all backdrop-blur-sm">
                                                <btn.icon className="h-3.5 w-3.5" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ═══ WORKSPACE OVERLAY ═══ */}
            {currentProgram && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={closeDrawer} />
                    <div className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[92vw] lg:w-[65vw] xl:w-[60vw] workspace-surface overflow-y-auto toast-enter shadow-2xl">
                        {/* ── Workspace Header ── */}
                        <div className="sticky top-0 z-10 bg-white border-b border-[#e5e7eb] px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs text-[#9ca3af] mb-2">
                                <button onClick={closeDrawer} className="hover:text-[#4b5563] transition-colors">Dashboard</button>
                                <ChevronRight className="h-3 w-3" />
                                <button onClick={closeDrawer} className="hover:text-[#4b5563] transition-colors">Programs</button>
                                <ChevronRight className="h-3 w-3" />
                                <span className="text-[#111827] font-medium truncate">{currentProgram.name}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <h2 className="text-xl font-bold text-[#111827] truncate">{currentProgram.name}</h2>
                                    {(() => {
                                        const sc = statusConfig[currentProgram.status]; return (
                                            <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider shrink-0", sc.lightBg, sc.lightText)}>
                                                <span className={cn("w-1.5 h-1.5 rounded-full", sc.dot)} />{sc.label}
                                            </span>
                                        );
                                    })()}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Button size="sm" variant="outline" onClick={() => setToastMsg("📢 Announcement sent to all participants")} className="h-8 rounded-lg border-[#e5e7eb] text-[#4b5563] text-xs hover:bg-gray-50">
                                        <Megaphone className="h-3.5 w-3.5 mr-1.5" />Send Announcement
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => setToastMsg("✏️ Edit mode activated")} className="h-8 rounded-lg border-[#e5e7eb] text-[#4b5563] text-xs hover:bg-gray-50">
                                        <Pencil className="h-3.5 w-3.5 mr-1.5" />Edit
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(currentProgram.registrationLink); setToastMsg("🔗 Link copied to clipboard"); }} className="h-8 rounded-lg border-[#e5e7eb] text-[#4b5563] text-xs hover:bg-gray-50">
                                        <Share2 className="h-3.5 w-3.5 mr-1.5" />Share
                                    </Button>
                                    <button onClick={closeDrawer} className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-gray-100 transition-colors"><X className="h-4 w-4 text-[#9ca3af]" /></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 mt-4 p-1 rounded-xl bg-[#f9fafb] border border-[#e5e7eb] w-fit">
                                {detailTabDefs.map(tab => (
                                    <button key={tab.key} onClick={() => setDrawerTab(tab.key)} className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                        drawerTab === tab.key ? "bg-[#2563EB] text-white shadow-sm" : "text-[#4b5563] hover:text-[#111827] hover:bg-white"
                                    )}>
                                        <tab.icon className="h-3.5 w-3.5" />{tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ── Workspace Content ── */}
                        <div className="p-6 space-y-6 pb-24 lg:pb-8">

                            {/* ── TAB: Overview (60/40) ── */}
                            {drawerTab === "overview" && (
                                <div className="grid gap-6 lg:grid-cols-5">
                                    <div className="lg:col-span-3 space-y-6">
                                        {/* Description */}
                                        <div className="workspace-card p-6">
                                            <h3 className="text-sm font-bold text-[#111827] mb-2">Program Description</h3>
                                            <p className="text-sm text-[#4b5563] leading-relaxed">{currentProgram.description}</p>
                                        </div>
                                        {/* Key Info Grid */}
                                        <div className="workspace-card p-6">
                                            <h3 className="text-sm font-bold text-[#111827] mb-4">Key Information</h3>
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {[
                                                    { label: "Start Date", value: new Date(currentProgram.startDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }), icon: CalendarDays },
                                                    { label: "End Date", value: new Date(currentProgram.endDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }), icon: CalendarDays },
                                                    { label: "Lead Trainer", value: currentProgram.leadTrainer || "Not assigned", icon: UserCheck },
                                                    { label: "Capacity", value: `${currentProgram.attendeeCount} / ${currentProgram.capacity}`, icon: Users },
                                                ].map(item => (
                                                    <div key={item.label} className="flex items-start gap-3 p-3 rounded-lg bg-[#f9fafb]">
                                                        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-50 shrink-0"><item.icon className="h-4 w-4 text-[#2563EB]" /></div>
                                                        <div>
                                                            <p className="text-[11px] uppercase tracking-wider text-[#9ca3af] font-medium">{item.label}</p>
                                                            <p className="text-sm font-semibold text-[#111827] font-mono">{item.value}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Sponsors */}
                                        {currentProgram.sponsors.length > 0 && (
                                            <div className="workspace-card p-6">
                                                <h3 className="text-sm font-bold text-[#111827] mb-3">Sponsors</h3>
                                                <div className="flex flex-wrap gap-3">
                                                    {currentProgram.sponsors.map(s => (
                                                        <div key={s.name} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
                                                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold">{s.name.slice(0, 2).toUpperCase()}</div>
                                                            <span className="text-sm font-medium text-[#111827]">{s.name}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {/* Lifecycle Stages */}
                                        <div className="workspace-card p-6">
                                            <h3 className="text-sm font-bold text-[#111827] mb-3">Lifecycle Stages</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {(["registration", "filtration", "sessions", "assignment"] as const).map(stage => (
                                                    <span key={stage} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium capitalize", currentProgram.enabledStages[stage] ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-gray-50 text-[#9ca3af] border border-[#e5e7eb] line-through")}>
                                                        {currentProgram.enabledStages[stage] ? "✓ " : "✗ "}{stage}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    {/* Right — Analytics */}
                                    <div className="lg:col-span-2 space-y-6">
                                        {/* Progress */}
                                        <div className="workspace-card p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <h3 className="text-sm font-bold text-[#111827]">Overall Progress</h3>
                                                <span className="text-sm font-bold text-[#2563EB]">{currentProgram.progress}%</span>
                                            </div>
                                            <div className="h-2.5 rounded-full bg-[#f1f5f9] overflow-hidden">
                                                <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] transition-all duration-700" style={{ width: `${currentProgram.progress}%` }} />
                                            </div>
                                        </div>
                                        {/* App Volume Chart */}
                                        <div className="workspace-card p-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                                                <h3 className="text-sm font-bold text-[#111827]">Application Volume</h3>
                                            </div>
                                            <MiniLineChart />
                                            <div className="flex items-center justify-between mt-3 text-[11px] text-[#9ca3af] font-mono">
                                                <span>Jan</span><span>Mar</span><span>Jun</span><span>Sep</span><span>Dec</span>
                                            </div>
                                        </div>
                                        {/* Sponsor Contribution */}
                                        <div className="workspace-card p-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <PieChart className="h-4 w-4 text-[#7C3AED]" />
                                                <h3 className="text-sm font-bold text-[#111827]">Sponsor Contributions</h3>
                                            </div>
                                            <MiniDonut segments={currentProgram.sponsors.length > 0 ? currentProgram.sponsors.map((s, i) => ({ label: s.name, value: [45, 30, 25, 15][i] ?? 10, color: ["#2563EB", "#7C3AED", "#F59E0B", "#10B981"][i] ?? "#94A3B8" })) : [{ label: "None", value: 1, color: "#e5e7eb" }]} />
                                            <div className="mt-3 space-y-1.5">
                                                {currentProgram.sponsors.map((s, i) => (
                                                    <div key={s.name} className="flex items-center justify-between text-xs">
                                                        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: ["#2563EB", "#7C3AED", "#F59E0B", "#10B981"][i] ?? "#94A3B8" }} /><span className="text-[#4b5563]">{s.name}</span></div>
                                                        <span className="font-mono text-[#111827] font-medium">{[45, 30, 25, 15][i] ?? 10}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Events */}
                                        {drawerEvents.length > 0 && (
                                            <div className="workspace-card p-6">
                                                <h3 className="text-sm font-bold text-[#111827] mb-3">Events ({drawerEvents.length})</h3>
                                                <div className="space-y-2">
                                                    {drawerEvents.map(evt => {
                                                        const evtSc = statusConfig[evt.status];
                                                        return (
                                                            <div key={evt.id} className="flex items-center justify-between p-3 rounded-lg bg-[#f9fafb]">
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-sm font-medium text-[#111827] truncate">{evt.name}</p>
                                                                    <p className="text-xs text-[#9ca3af] font-mono">{new Date(evt.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · {evt.attendeeCount} attendees</p>
                                                                </div>
                                                                <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase shrink-0 ml-2", evtSc.lightBg, evtSc.lightText)}><span className={cn("w-1 h-1 rounded-full", evtSc.dot)} />{evtSc.label}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ── TAB: Timeline Kanban ── */}
                            {drawerTab === "timeline" && (
                                <div className="space-y-6">
                                    <div className="workspace-card p-6">
                                        <TimelineBuilder steps={currentProgram.timelineSteps} onChange={handleTimelineChange} activeStepId={drawerApplicants.find(a => a.status === "approved")?.currentStepId} />
                                    </div>
                                    {/* Kanban Board */}
                                    <div>
                                        <h3 className="text-sm font-bold text-[#111827] mb-4">Participant Pipeline</h3>
                                        <div className="grid grid-cols-5 gap-4 overflow-x-auto">
                                            {kanbanColumns.map(col => {
                                                const colApplicants = col.key === "filtration"
                                                    ? drawerApplicants.filter(a => a.status === "applied")
                                                    : col.key === "completion"
                                                        ? drawerApplicants.filter(a => a.status === "approved" && a.currentStepId.includes("assign"))
                                                        : col.key === "sessions"
                                                            ? drawerApplicants.filter(a => a.status === "approved" && !a.currentStepId.includes("assign"))
                                                            : drawerApplicants.filter(a => col.statuses.includes(a.status));
                                                return (
                                                    <div key={col.key} className="kanban-column p-3">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm">{col.emoji}</span>
                                                                <span className="text-xs font-bold text-[#111827] uppercase tracking-wider">{col.label}</span>
                                                            </div>
                                                            <span className="flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-[#e5e7eb] text-[10px] font-bold text-[#4b5563]">{colApplicants.length}</span>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {colApplicants.map(app => {
                                                                const person = people.find(p => p.id === app.personId);
                                                                const score = getApplicantScore(app.id);
                                                                return (
                                                                    <div key={app.id} className="kanban-card p-3">
                                                                        <div className="flex items-center gap-2 mb-2">
                                                                            <div className="h-7 w-7 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0">{person?.name.split(" ").map(n => n[0]).join("")}</div>
                                                                            <div className="min-w-0 flex-1">
                                                                                <p className="text-xs font-semibold text-[#111827] truncate">{person?.name}</p>
                                                                                <p className="text-[10px] text-[#9ca3af] truncate font-mono">{person?.email}</p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center justify-between">
                                                                            <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-bold", score >= 80 ? "bg-emerald-50 text-emerald-700" : score >= 70 ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700")}>{score}%</span>
                                                                            <div className="flex items-center gap-1">
                                                                                {col.key === "waitlist" ? (
                                                                                    <>
                                                                                        <button onClick={() => setNotifyModal({ applicantId: app.id, name: person?.name ?? "Unknown" })} className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-semibold hover:bg-emerald-100 transition-colors">Notify</button>
                                                                                        <button onClick={() => handleApplicantStatusChange(app.id, "approved", currentProgram.timelineSteps[2]?.id)} className="px-2 py-1 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold hover:bg-[#1D4ED8] transition-colors">Approve</button>
                                                                                    </>
                                                                                ) : col.key === "registration" || col.key === "filtration" ? (
                                                                                    <>
                                                                                        <button onClick={() => handleApplicantStatusChange(app.id, "waitlisted")} className="px-2 py-1 rounded-md bg-amber-50 text-amber-700 text-[10px] font-semibold hover:bg-amber-100 transition-colors">Review</button>
                                                                                        <button onClick={() => handleApplicantStatusChange(app.id, "approved", currentProgram.timelineSteps[2]?.id)} className="px-2 py-1 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold hover:bg-[#1D4ED8] transition-colors">Approve</button>
                                                                                    </>
                                                                                ) : null}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                            {colApplicants.length === 0 && <p className="text-[11px] text-[#9ca3af] text-center py-6">No applicants</p>}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    {/* Credential Card */}
                                    {credentialCard && (
                                        <div className="workspace-card border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-emerald-600" /><h4 className="text-sm font-bold text-emerald-700">Credential Generated</h4></div>
                                                <button onClick={() => setCredentialCard(null)} className="text-[#9ca3af] hover:text-[#111827]"><X className="h-4 w-4" /></button>
                                            </div>
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="rounded-lg bg-white border border-[#e5e7eb] p-3">
                                                    <p className="text-[10px] uppercase tracking-wider text-[#9ca3af] mb-1">Email</p>
                                                    <p className="text-sm font-mono text-[#111827]">{credentialCard.email}</p>
                                                </div>
                                                <div className="rounded-lg bg-white border border-[#e5e7eb] p-3">
                                                    <p className="text-[10px] uppercase tracking-wider text-[#9ca3af] mb-1">Temporary Password</p>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-mono text-[#111827] flex-1">{revealedPasswords.has(credentialCard.applicantId) ? credentialCard.password : "••••••••"}</p>
                                                        <button onClick={() => setRevealedPasswords(prev => { const next = new Set(prev); next.has(credentialCard.applicantId) ? next.delete(credentialCard.applicantId) : next.add(credentialCard.applicantId); return next; })} className="h-7 w-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-[#9ca3af] hover:text-[#111827] transition-colors">
                                                            {revealedPasswords.has(credentialCard.applicantId) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                        </button>
                                                        <button onClick={() => { navigator.clipboard.writeText(credentialCard.password); setCopiedId(credentialCard.applicantId); setTimeout(() => setCopiedId(null), 2000); }} className="h-7 w-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-[#9ca3af] hover:text-[#111827] transition-colors">
                                                            {copiedId === credentialCard.applicantId ? <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-[11px] text-[#9ca3af]">This password has been sent to the applicant via Email & WhatsApp. It will expire after first login.</p>
                                        </div>
                                    )}
                                    {/* Notify Modal */}
                                    {notifyModal && (
                                        <div className="workspace-card border-blue-200 bg-blue-50/50 p-5 space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-sm font-bold text-[#111827]">Notify {notifyModal.name}</h4>
                                                <button onClick={() => setNotifyModal(null)} className="text-[#9ca3af] hover:text-[#111827]"><X className="h-4 w-4" /></button>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => setNotifyChannel("email")} className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all", notifyChannel === "email" ? "bg-[#2563EB] text-white" : "bg-white border border-[#e5e7eb] text-[#4b5563]")}><Mail className="h-3.5 w-3.5" />Email</button>
                                                <button onClick={() => setNotifyChannel("whatsapp")} className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all", notifyChannel === "whatsapp" ? "bg-emerald-500 text-white" : "bg-white border border-[#e5e7eb] text-[#4b5563]")}><MessageCircle className="h-3.5 w-3.5" />WhatsApp</button>
                                            </div>
                                            <div className="rounded-lg bg-white border border-[#e5e7eb] p-4">
                                                <p className="text-xs text-[#9ca3af] mb-2">Message Preview</p>
                                                <p className="text-sm text-[#4b5563]">Dear {notifyModal.name}, you have been placed on the waitlist for <strong>{currentProgram.name}</strong>. We will notify you of any status updates. Thank you for your interest!</p>
                                            </div>
                                            <Button size="sm" onClick={() => { setToastMsg(`${notifyChannel === "email" ? "📧" : "📱"} ${notifyChannel === "email" ? "Email" : "WhatsApp"} sent to ${notifyModal.name}`); setNotifyModal(null); }} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg text-xs">
                                                <Send className="h-3.5 w-3.5 mr-1.5" />Send Notification
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ── TAB: Participants ── */}
                            {drawerTab === "participants" && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                                            <Input placeholder="Search participants…" value={participantSearch} onChange={e => setParticipantSearch(e.target.value)} className="pl-9 h-9 rounded-xl border-[#e5e7eb] bg-white text-sm text-[#111827] placeholder:text-[#9ca3af]" />
                                        </div>
                                        <span className="text-xs text-[#9ca3af] whitespace-nowrap">{drawerApplicants.length} total</span>
                                    </div>
                                    <div className="workspace-card overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead><tr className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Name</th>
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Email</th>
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Status</th>
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Applied</th>
                                                <th className="text-right px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Actions</th>
                                            </tr></thead>
                                            <tbody className="divide-y divide-[#e5e7eb]">
                                                {participantsFiltered.map(app => {
                                                    const person = people.find(p => p.id === app.personId);
                                                    const stCfg: Record<string, { bg: string; text: string }> = {
                                                        applied: { bg: "bg-blue-50", text: "text-blue-700" },
                                                        waitlisted: { bg: "bg-amber-50", text: "text-amber-700" },
                                                        approved: { bg: "bg-emerald-50", text: "text-emerald-700" },
                                                        rejected: { bg: "bg-red-50", text: "text-red-700" },
                                                    };
                                                    const st = stCfg[app.status];
                                                    return (
                                                        <tr key={app.id} className="hover:bg-[#f9fafb] transition-colors">
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="h-7 w-7 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0">{person?.name.split(" ").map(n => n[0]).join("")}</div>
                                                                    <span className="font-medium text-[#111827]">{person?.name}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-[#4b5563] font-mono text-xs">{person?.email}</td>
                                                            <td className="px-4 py-3"><span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase", st.bg, st.text)}>{app.status}</span></td>
                                                            <td className="px-4 py-3 text-[#9ca3af] text-xs font-mono">{new Date(app.appliedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    {app.status === "applied" && (
                                                                        <>
                                                                            <button onClick={() => handleApplicantStatusChange(app.id, "approved", currentProgram.timelineSteps[2]?.id)} className="px-2 py-1 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold hover:bg-[#1D4ED8] transition-colors">Approve</button>
                                                                            <button onClick={() => handleApplicantStatusChange(app.id, "rejected")} className="px-2 py-1 rounded-md bg-red-50 text-red-700 text-[10px] font-semibold hover:bg-red-100 transition-colors">Reject</button>
                                                                        </>
                                                                    )}
                                                                    {app.status === "waitlisted" && (
                                                                        <button onClick={() => handleApplicantStatusChange(app.id, "approved", currentProgram.timelineSteps[2]?.id)} className="px-2 py-1 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold hover:bg-[#1D4ED8] transition-colors">Approve</button>
                                                                    )}
                                                                    {app.status === "approved" && app.tempPassword && (
                                                                        <button title={`Password: ${app.tempPassword}`} onClick={() => setToastMsg(`🔑 Temp password for ${person?.name}: ${app.tempPassword}`)} className="h-7 w-7 rounded-lg hover:bg-emerald-50 flex items-center justify-center text-emerald-600 hover:text-emerald-700 transition-colors"><KeyRound className="h-3.5 w-3.5" /></button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                        {participantsFiltered.length === 0 && <p className="text-center py-8 text-sm text-[#9ca3af]">No participants found</p>}
                                    </div>
                                </div>
                            )}

                            {/* ── TAB: Collaborators ── */}
                            {drawerTab === "collaborators" && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-[#111827]">Access Management</h3>
                                        <Button size="sm" onClick={() => setGrantAccessOpen(!grantAccessOpen)} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg text-xs gap-1.5"><UserPlus className="h-3.5 w-3.5" />Grant Access</Button>
                                    </div>
                                    {grantAccessOpen && (
                                        <div className="workspace-card border-blue-200 bg-blue-50/50 p-5 space-y-3">
                                            <h4 className="text-sm font-bold text-[#111827]">Add Collaborator</h4>
                                            <div className="space-y-2">
                                                {accounts.filter(a => a.role !== "superadmin" && !currentProgram.collaborators.some(c => c.accountId === a.id)).map(acc => (
                                                    <div key={acc.id} className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e5e7eb]">
                                                        <div>
                                                            <p className="text-sm font-medium text-[#111827]">{acc.name}</p>
                                                            <p className="text-xs text-[#9ca3af] font-mono">{acc.email}</p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button onClick={() => handleAddCollaborator(acc.id, "admin")} className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold hover:bg-blue-100 transition-colors">Admin</button>
                                                            <button onClick={() => handleAddCollaborator(acc.id, "moderator")} className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-semibold hover:bg-emerald-100 transition-colors">Moderator</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <div className="workspace-card overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead><tr className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Name</th>
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Role</th>
                                                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Granted</th>
                                                <th className="text-right px-4 py-3 text-[11px] uppercase tracking-wider font-bold text-[#9ca3af]">Actions</th>
                                            </tr></thead>
                                            <tbody className="divide-y divide-[#e5e7eb]">
                                                {currentProgram.collaborators.map(collab => {
                                                    const acc = accounts.find(a => a.id === collab.accountId);
                                                    return (
                                                        <tr key={collab.id} className="hover:bg-[#f9fafb] transition-colors">
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="h-7 w-7 rounded-full bg-violet-50 text-violet-600 text-[10px] font-bold flex items-center justify-center shrink-0">{acc?.name.split(" ").map(n => n[0]).join("")}</div>
                                                                    <div>
                                                                        <span className="font-medium text-[#111827]">{acc?.name}</span>
                                                                        <p className="text-xs text-[#9ca3af] font-mono">{acc?.email}</p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3"><span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase", collab.role === "admin" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700")}>{collab.role}</span></td>
                                                            <td className="px-4 py-3 text-[#9ca3af] text-xs font-mono">{new Date(collab.grantedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                                                            <td className="px-4 py-3 text-right">
                                                                <button onClick={() => handleRemoveCollaborator(collab.id)} className="h-7 w-7 rounded-lg hover:bg-red-50 flex items-center justify-center text-red-400 hover:text-red-600 transition-colors ml-auto"><Trash2 className="h-3.5 w-3.5" /></button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                        {currentProgram.collaborators.length === 0 && <p className="text-center py-8 text-sm text-[#9ca3af]">No collaborators yet</p>}
                                    </div>
                                </div>
                            )}

                        </div>{/* end .p-6 content */}
                    </div>{/* end workspace panel */}
                </>
            )}

            <CreatorDialog open={creating} onClose={() => setCreating(false)} type="program" onCreateProgram={p => dispatch({ type: "ADD_PROGRAM", payload: p })} />
            {toastMsg && <Toast message={toastMsg} onClose={handleToastClose} />}
        </>
    );
}
