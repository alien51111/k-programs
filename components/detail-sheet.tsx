"use client";

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    CalendarDays,
    Users,
    Link2,
    Tag,
    Briefcase,
    FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/context";
import { formatDateTime, formatDate } from "@/lib/hijri";
import type { Program, Event } from "@/lib/data";

const statusStyles: Record<string, string> = {
    draft: "badge-draft",
    upcoming: "badge-upcoming",
    live: "badge-live",
    completed: "badge-completed",
};

interface DetailSheetProps {
    open: boolean;
    onClose: () => void;
    item: Program | Event | null;
    type: "program" | "event";
    childEvents?: Event[];
    parentProgram?: Program | null;
}

export function DetailSheet({
    open,
    onClose,
    item,
    type,
    childEvents = [],
    parentProgram,
}: DetailSheetProps) {
    const { hijri } = useApp();

    if (!item) return null;

    const isProgram = type === "program";
    const program = isProgram ? (item as Program) : null;

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader className="space-y-4 pb-4">
                    {/* Badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                            variant="outline"
                            className={cn(
                                "text-xs capitalize",
                                isProgram ? "border-[#2563EB]/30 text-[#2563EB]" : "border-emerald-500/30 text-emerald-600"
                            )}
                        >
                            {type}
                        </Badge>
                        <span
                            className={cn(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
                                statusStyles[item.status]
                            )}
                        >
                            {item.status}
                        </span>
                    </div>

                    <SheetTitle className="text-xl font-bold">
                        {item.name}
                    </SheetTitle>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.description}
                    </p>
                </SheetHeader>

                <Separator />

                {/* Info cards */}
                <div className="py-4 space-y-4">
                    {/* Parent program (for events) */}
                    {!isProgram && parentProgram && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#2563EB]/5 border border-[#2563EB]/10">
                            <Briefcase className="h-5 w-5 text-[#2563EB]" />
                            <div>
                                <p className="text-xs text-muted-foreground">Parent Program</p>
                                <p className="text-sm font-medium text-[#2563EB]">
                                    {parentProgram.name}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Progress bar (programs) */}
                    {isProgram && program && (
                        <div className="p-3 rounded-xl bg-muted/50">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">Progress</p>
                                <p className="text-xs font-medium">{program.progress}%</p>
                            </div>
                            <div className="progress-bar">
                                <div
                                    className="progress-bar-fill"
                                    style={{ width: `${program.progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Date */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <CalendarDays className="h-5 w-5 text-[#2563EB]" />
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {isProgram ? "Duration" : "Date & Time"}
                            </p>
                            <p className="text-sm font-medium">
                                {isProgram && program
                                    ? `${formatDate(program.startDate, hijri)} → ${formatDate(program.endDate, hijri)}`
                                    : formatDateTime((item as Event).date, hijri)}
                            </p>
                        </div>
                    </div>

                    {/* Attendees */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <Users className="h-5 w-5 text-emerald-600" />
                        <div>
                            <p className="text-xs text-muted-foreground">Attendees</p>
                            <p className="text-sm font-medium">
                                {item.attendeeCount} registered
                            </p>
                        </div>
                    </div>

                    {/* Registration */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <Link2 className="h-5 w-5 text-violet-600" />
                        <div>
                            <p className="text-xs text-muted-foreground">Registration</p>
                            <a
                                href={item.registrationLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-[#2563EB] hover:underline"
                            >
                                View Registration Link →
                            </a>
                        </div>
                    </div>
                </div>

                {/* Sponsors */}
                {item.sponsors.length > 0 && (
                    <>
                        <Separator />
                        <div className="py-4">
                            <div className="flex items-center gap-2 mb-3">
                                <Tag className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">Sponsors</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {item.sponsors.map((s) => (
                                    <Badge
                                        key={s.name}
                                        variant="secondary"
                                        className="rounded-lg px-3 py-1"
                                    >
                                        {s.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* Child events (for programs) */}
                {isProgram && childEvents.length > 0 && (
                    <>
                        <Separator />
                        <div className="py-4">
                            <div className="flex items-center gap-2 mb-3">
                                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">
                                    Events ({childEvents.length})
                                </p>
                            </div>
                            <div className="space-y-2">
                                {childEvents.map((evt) => (
                                    <div
                                        key={evt.id}
                                        className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium truncate">
                                                {evt.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatDate(evt.date, hijri)}
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize shrink-0 ml-2",
                                                statusStyles[evt.status]
                                            )}
                                        >
                                            {evt.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* Custom fields */}
                {item.customFields.length > 0 && (
                    <>
                        <Separator />
                        <div className="py-4">
                            <div className="flex items-center gap-2 mb-3">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">Additional Details</p>
                            </div>
                            <div className="space-y-2">
                                {item.customFields.map((cf) => (
                                    <div
                                        key={cf.id}
                                        className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
                                    >
                                        <span className="text-sm text-muted-foreground">
                                            {cf.label}
                                        </span>
                                        <span className="text-sm font-medium">{cf.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
