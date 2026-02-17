"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/context";
import { formatDate } from "@/lib/hijri";

type Status = "draft" | "upcoming" | "live" | "completed";

const statusStyles: Record<Status, string> = {
    draft: "badge-draft",
    upcoming: "badge-upcoming",
    live: "badge-live",
    completed: "badge-completed",
};

interface ItemCardProps {
    name: string;
    description: string;
    date: string;
    attendeeCount: number;
    status: Status;
    sponsors: { name: string; logoUrl?: string }[];
    progress?: number;
    parentLabel?: string;
    onClick?: () => void;
    className?: string;
}

export function ItemCard({
    name,
    description,
    date,
    attendeeCount,
    status,
    sponsors,
    progress,
    parentLabel,
    onClick,
    className,
}: ItemCardProps) {
    const { hijri } = useApp();

    return (
        <Card
            onClick={onClick}
            className={cn(
                "group relative overflow-hidden border border-border bg-card shadow-sm rounded-2xl cursor-pointer",
                "hover:shadow-lg hover:border-[#2563EB]/20 transition-all duration-300",
                className
            )}
        >
            <div className="p-5 space-y-4">
                {/* Header: title + status */}
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-foreground truncate group-hover:text-[#2563EB] transition-colors">
                            {name}
                        </h3>
                        {parentLabel && (
                            <p className="text-xs text-[#2563EB] font-medium mt-0.5">
                                {parentLabel}
                            </p>
                        )}
                    </div>
                    <span
                        className={cn(
                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 capitalize",
                            statusStyles[status]
                        )}
                    >
                        {status}
                    </span>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground line-clamp-2">
                    {description}
                </p>

                {/* Progress bar (programs) */}
                {progress !== undefined && (
                    <div>
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {progress}% complete
                        </p>
                    </div>
                )}

                {/* Sponsors */}
                {sponsors.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {sponsors.slice(0, 3).map((s) => (
                            <Badge
                                key={s.name}
                                variant="secondary"
                                className="text-xs px-2 py-0.5 font-normal rounded-md"
                            >
                                {s.name}
                            </Badge>
                        ))}
                        {sponsors.length > 3 && (
                            <Badge
                                variant="secondary"
                                className="text-xs px-2 py-0.5 font-normal rounded-md"
                            >
                                +{sponsors.length - 3}
                            </Badge>
                        )}
                    </div>
                )}

                {/* Footer: date + attendees */}
                <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(date, hijri)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {attendeeCount}
                    </div>
                </div>
            </div>
        </Card>
    );
}
