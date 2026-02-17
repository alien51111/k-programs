"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
    progress?: number;        // 0–100, optional progress bar
    className?: string;
    iconColor?: string;
    iconBg?: string;
}

export function StatsCard({
    label,
    value,
    icon: Icon,
    trend,
    trendUp,
    progress,
    className,
    iconColor = "text-[#2563EB]",
    iconBg = "bg-[#2563EB]/10",
}: StatsCardProps) {
    return (
        <Card
            className={cn(
                "group relative overflow-hidden border border-border bg-card shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl",
                className
            )}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.02] to-[#1D4ED8]/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <CardContent className="relative p-6">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">{label}</p>
                        <p className="text-3xl font-bold tracking-tight">{value}</p>
                        {trend && (
                            <p
                                className={cn(
                                    "text-xs font-medium",
                                    trendUp ? "text-emerald-600" : "text-red-500"
                                )}
                            >
                                {trend}
                            </p>
                        )}
                    </div>
                    <div
                        className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
                            iconBg
                        )}
                    >
                        <Icon className={cn("h-5 w-5", iconColor)} />
                    </div>
                </div>

                {/* Optional progress bar */}
                {progress !== undefined && (
                    <div className="mt-4">
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1.5">
                            {progress}% completion
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
