"use client";

import { useState, useMemo } from "react";
import {
    Search,
    ArrowUpDown,
    FileSpreadsheet,
    FileText,
    Users,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { formatIraqiPhone, getCarrier } from "@/lib/phone";
import { exportToExcel, exportToPDF } from "@/lib/export";

type SortKey = "name" | "email" | "jobTitle" | "company";
type SortDir = "asc" | "desc";

export default function PeoplePage() {
    const { state } = useApp();
    const { programs, events, people } = state;

    const [search, setSearch] = useState("");
    const [companyFilter, setCompanyFilter] = useState("all");
    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [sortDir, setSortDir] = useState<SortDir>("asc");
    const [exporting, setExporting] = useState(false);

    const programMap = useMemo(
        () => Object.fromEntries(programs.map((p) => [p.id, p.name])),
        [programs]
    );
    const eventMap = useMemo(
        () => Object.fromEntries(events.map((e) => [e.id, e.name])),
        [events]
    );

    const companies = useMemo(() => {
        const set = new Set(people.map((p) => p.company));
        return Array.from(set).sort();
    }, [people]);

    const filtered = useMemo(() => {
        let result = people.filter((p) => {
            const matchesSearch =
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.email.toLowerCase().includes(search.toLowerCase()) ||
                p.company.toLowerCase().includes(search.toLowerCase());
            const matchesCompany =
                companyFilter === "all" || p.company === companyFilter;
            return matchesSearch && matchesCompany;
        });
        result.sort((a, b) => {
            const av = a[sortKey].toLowerCase();
            const bv = b[sortKey].toLowerCase();
            return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        });
        return result;
    }, [people, search, companyFilter, sortKey, sortDir]);

    function toggleSort(key: SortKey) {
        if (sortKey === key) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    }

    async function handleExportExcel() {
        setExporting(true);
        try {
            await exportToExcel(filtered, programs, events);
        } finally {
            setExporting(false);
        }
    }

    async function handleExportPDF() {
        setExporting(true);
        try {
            await exportToPDF(filtered, programs, events);
        } finally {
            setExporting(false);
        }
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">People</h1>
                    <p className="text-muted-foreground mt-1">
                        Your contact registry — track participation across programs and events.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={handleExportExcel}
                        variant="outline"
                        className="rounded-xl"
                        disabled={exporting || filtered.length === 0}
                    >
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Export Excel
                    </Button>
                    <Button
                        onClick={handleExportPDF}
                        variant="outline"
                        className="rounded-xl"
                        disabled={exporting || filtered.length === 0}
                    >
                        <FileText className="h-4 w-4 mr-2" />
                        Export PDF
                    </Button>
                </div>
            </div>

            {/* Search + Company Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search people..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 rounded-xl bg-card border-border"
                    />
                </div>
                <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground"
                >
                    <option value="all">All Companies</option>
                    {companies.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>
            </div>

            {/* Table */}
            {filtered.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title={people.length === 0 ? "No people yet" : "No matching results"}
                    description={
                        people.length === 0
                            ? "Add your first contact to start tracking participation."
                            : "Try adjusting your search or filter criteria."
                    }
                />
            ) : (
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>
                                        <button
                                            onClick={() => toggleSort("name")}
                                            className="flex items-center gap-1 font-semibold"
                                        >
                                            Name
                                            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                                        </button>
                                    </TableHead>
                                    <TableHead>
                                        <button
                                            onClick={() => toggleSort("email")}
                                            className="flex items-center gap-1 font-semibold"
                                        >
                                            Email
                                            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                                        </button>
                                    </TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>
                                        <button
                                            onClick={() => toggleSort("jobTitle")}
                                            className="flex items-center gap-1 font-semibold"
                                        >
                                            Job Title
                                            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                                        </button>
                                    </TableHead>
                                    <TableHead>
                                        <button
                                            onClick={() => toggleSort("company")}
                                            className="flex items-center gap-1 font-semibold"
                                        >
                                            Company
                                            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                                        </button>
                                    </TableHead>
                                    <TableHead>Participation</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((person) => {
                                    const carrier = getCarrier(person.phone);
                                    return (
                                        <TableRow key={person.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-xs font-bold text-white shrink-0">
                                                        {person.name
                                                            .split(" ")
                                                            .map((n) => n[0])
                                                            .join("")
                                                            .slice(0, 2)}
                                                    </div>
                                                    <span className="font-medium whitespace-nowrap">
                                                        {person.name}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {person.email}
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <span className="text-sm">
                                                        {formatIraqiPhone(person.phone)}
                                                    </span>
                                                    {carrier && (
                                                        <span className="block text-[10px] text-muted-foreground">
                                                            {carrier}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{person.jobTitle}</TableCell>
                                            <TableCell>{person.company}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1 max-w-[260px]">
                                                    {person.attendedPrograms.map((pid) => (
                                                        <Badge
                                                            key={pid}
                                                            className="bg-[#2563EB]/10 text-[#2563EB] border-0 text-[10px] px-1.5 py-0 rounded-md"
                                                        >
                                                            {programMap[pid] || pid}
                                                        </Badge>
                                                    ))}
                                                    {person.attendedEvents.map((eid) => (
                                                        <Badge
                                                            key={eid}
                                                            className="bg-emerald-500/10 text-emerald-700 border-0 text-[10px] px-1.5 py-0 rounded-md"
                                                        >
                                                            {eventMap[eid] || eid}
                                                        </Badge>
                                                    ))}
                                                    {person.attendedPrograms.length === 0 &&
                                                        person.attendedEvents.length === 0 && (
                                                            <span className="text-xs text-muted-foreground">
                                                                No activity
                                                            </span>
                                                        )}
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
