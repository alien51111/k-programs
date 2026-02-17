"use client";

import { cn } from "@/lib/utils";

interface SkeletonCardProps {
    className?: string;
    variant?: "card" | "row" | "stat";
}

export function SkeletonCard({ className, variant = "card" }: SkeletonCardProps) {
    if (variant === "stat") {
        return (
            <div className={cn("rounded-2xl bg-card p-6 shadow-sm border border-border", className)}>
                <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                        <div className="skeleton h-3 w-24" />
                        <div className="skeleton h-8 w-16" />
                        <div className="skeleton h-3 w-20" />
                    </div>
                    <div className="skeleton h-11 w-11 rounded-xl" />
                </div>
            </div>
        );
    }

    if (variant === "row") {
        return (
            <div className={cn("flex items-center gap-4 py-4 px-4", className)}>
                <div className="skeleton h-10 w-10 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                    <div className="skeleton h-4 w-32" />
                    <div className="skeleton h-3 w-48" />
                </div>
                <div className="skeleton h-6 w-16 rounded-full" />
            </div>
        );
    }

    return (
        <div className={cn("rounded-2xl bg-card p-6 shadow-sm border border-border", className)}>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="skeleton h-5 w-40" />
                    <div className="skeleton h-6 w-16 rounded-full" />
                </div>
                <div className="space-y-2">
                    <div className="skeleton h-3 w-full" />
                    <div className="skeleton h-3 w-3/4" />
                </div>
                <div className="flex gap-2">
                    <div className="skeleton h-6 w-20 rounded-full" />
                    <div className="skeleton h-6 w-16 rounded-full" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                    <div className="skeleton h-3 w-24" />
                    <div className="skeleton h-3 w-16" />
                </div>
            </div>
        </div>
    );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} variant="stat" />
            ))}
        </div>
    );
}
