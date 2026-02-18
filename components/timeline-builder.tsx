"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    X,
    GripVertical,
    ChevronUp,
    ChevronDown,
    CheckCircle2,
    Circle,
    Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimelineStep } from "@/lib/data";

interface TimelineBuilderProps {
    steps: TimelineStep[];
    onChange: (steps: TimelineStep[]) => void;
    activeStepId?: string;
    readOnly?: boolean;
}

export function TimelineBuilder({
    steps,
    onChange,
    activeStepId,
    readOnly = false,
}: TimelineBuilderProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editLabel, setEditLabel] = useState("");
    const [editDescription, setEditDescription] = useState("");

    const sortedSteps = [...steps].sort((a, b) => a.order - b.order);

    const activeIndex = activeStepId
        ? sortedSteps.findIndex((s) => s.id === activeStepId)
        : -1;

    function addStep() {
        const newStep: TimelineStep = {
            id: `step-${Date.now()}`,
            label: "New Step",
            order: sortedSteps.length + 1,
            description: "",
        };
        onChange([...steps, newStep]);
        setEditingId(newStep.id);
        setEditLabel(newStep.label);
        setEditDescription("");
    }

    function removeStep(id: string) {
        if (steps.length <= 1) return;
        const filtered = steps.filter((s) => s.id !== id);
        const reordered = filtered
            .sort((a, b) => a.order - b.order)
            .map((s, i) => ({ ...s, order: i + 1 }));
        onChange(reordered);
    }

    function moveStep(id: string, direction: "up" | "down") {
        const sorted = [...steps].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((s) => s.id === id);
        if (direction === "up" && idx === 0) return;
        if (direction === "down" && idx === sorted.length - 1) return;

        const swapIdx = direction === "up" ? idx - 1 : idx + 1;
        const tempOrder = sorted[idx].order;
        sorted[idx] = { ...sorted[idx], order: sorted[swapIdx].order };
        sorted[swapIdx] = { ...sorted[swapIdx], order: tempOrder };
        onChange(sorted);
    }

    function startEditing(step: TimelineStep) {
        setEditingId(step.id);
        setEditLabel(step.label);
        setEditDescription(step.description || "");
    }

    function saveEditing() {
        if (!editingId || !editLabel.trim()) return;
        onChange(
            steps.map((s) =>
                s.id === editingId
                    ? { ...s, label: editLabel.trim(), description: editDescription.trim() || undefined }
                    : s
            )
        );
        setEditingId(null);
    }

    function getStepState(index: number): "completed" | "active" | "pending" {
        if (activeIndex < 0) return "pending";
        if (index < activeIndex) return "completed";
        if (index === activeIndex) return "active";
        return "pending";
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        Program Timeline
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {sortedSteps.length} stages defined
                    </p>
                </div>
                {!readOnly && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addStep}
                        className="rounded-xl text-xs gap-1.5"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Stage
                    </Button>
                )}
            </div>

            {/* Timeline */}
            <div className="relative space-y-0">
                {sortedSteps.map((step, index) => {
                    const state = getStepState(index);
                    const isEditing = editingId === step.id;
                    const isLast = index === sortedSteps.length - 1;

                    return (
                        <div key={step.id} className="relative flex gap-4">
                            {/* Left: dot + connector */}
                            <div className="flex flex-col items-center pt-1">
                                <div
                                    className={cn(
                                        "flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-300 shrink-0",
                                        state === "completed" && "border-emerald-500 bg-emerald-500",
                                        state === "active" && "border-[#2563EB] bg-[#2563EB] shadow-lg shadow-blue-500/25",
                                        state === "pending" && "border-border bg-card"
                                    )}
                                >
                                    {state === "completed" ? (
                                        <CheckCircle2 className="h-4 w-4 text-white" />
                                    ) : state === "active" ? (
                                        <div className="h-2.5 w-2.5 rounded-full bg-white" />
                                    ) : (
                                        <Circle className="h-3 w-3 text-muted-foreground" />
                                    )}
                                </div>
                                {!isLast && (
                                    <div
                                        className={cn(
                                            "w-0.5 flex-1 min-h-[20px] transition-colors",
                                            state === "completed" ? "bg-emerald-500" : "bg-border"
                                        )}
                                    />
                                )}
                            </div>

                            {/* Right: content */}
                            <div className={cn(
                                "group flex-1 rounded-xl border transition-all duration-200 mb-3",
                                state === "active"
                                    ? "border-[#2563EB]/30 bg-[#2563EB]/5"
                                    : "border-transparent hover:border-border hover:bg-muted/30"
                            )}>
                                <div className="p-3 flex items-start gap-3">
                                    {/* Drag & reorder */}
                                    {!readOnly && (
                                        <div className="flex flex-col items-center gap-0.5 pt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => moveStep(step.id, "up")}
                                                className="p-0.5 rounded hover:bg-muted"
                                                disabled={index === 0}
                                            >
                                                <ChevronUp className={cn("h-3 w-3", index === 0 ? "text-muted-foreground/30" : "text-muted-foreground")} />
                                            </button>
                                            <GripVertical className="h-3 w-3 text-muted-foreground/40" />
                                            <button
                                                onClick={() => moveStep(step.id, "down")}
                                                className="p-0.5 rounded hover:bg-muted"
                                                disabled={isLast}
                                            >
                                                <ChevronDown className={cn("h-3 w-3", isLast ? "text-muted-foreground/30" : "text-muted-foreground")} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Step content */}
                                    <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <Input
                                                    value={editLabel}
                                                    onChange={(e) => setEditLabel(e.target.value)}
                                                    placeholder="Stage name..."
                                                    className="text-sm rounded-lg h-8"
                                                    autoFocus
                                                    onKeyDown={(e) => e.key === "Enter" && saveEditing()}
                                                />
                                                <Input
                                                    value={editDescription}
                                                    onChange={(e) => setEditDescription(e.target.value)}
                                                    placeholder="Description (optional)"
                                                    className="text-xs rounded-lg h-7"
                                                    onKeyDown={(e) => e.key === "Enter" && saveEditing()}
                                                />
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={saveEditing}
                                                        className="h-7 text-xs bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg"
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setEditingId(null)}
                                                        className="h-7 text-xs rounded-lg"
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className={cn(
                                                        "inline-flex items-center justify-center h-5 w-5 rounded-md text-[10px] font-bold",
                                                        state === "completed" && "bg-emerald-500/10 text-emerald-600",
                                                        state === "active" && "bg-[#2563EB]/10 text-[#2563EB]",
                                                        state === "pending" && "bg-muted text-muted-foreground"
                                                    )}>
                                                        {index + 1}
                                                    </span>
                                                    <p className={cn(
                                                        "text-sm font-medium",
                                                        state === "active" ? "text-[#2563EB]" : state === "completed" ? "text-emerald-700" : "text-foreground"
                                                    )}>
                                                        {step.label}
                                                    </p>
                                                </div>
                                                {step.description && (
                                                    <p className="text-xs text-muted-foreground mt-1 pl-7">
                                                        {step.description}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    {!readOnly && !isEditing && (
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => startEditing(step)}
                                                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                onClick={() => removeStep(step.id)}
                                                className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors"
                                                disabled={steps.length <= 1}
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
