"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center py-16 px-8 text-center",
                className
            )}
        >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2563EB]/10 mb-6">
                <Icon className="h-8 w-8 text-[#2563EB]" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
                {description}
            </p>
            {actionLabel && onAction && (
                <Button
                    onClick={onAction}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl px-6"
                >
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
