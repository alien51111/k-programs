"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Eye,
    EyeOff,
    Globe,
    Monitor,
    Smartphone,
    Tablet,
    ExternalLink,
    CalendarDays,
    Users,
    Tag,
    ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Program, PublicViewConfig, TimelineStep } from "@/lib/data";

interface PublicViewManagerProps {
    program: Program;
    onUpdate: (config: PublicViewConfig) => void;
}

type PreviewDevice = "desktop" | "tablet" | "mobile";

const deviceWidths: Record<PreviewDevice, string> = {
    desktop: "100%",
    tablet: "768px",
    mobile: "375px",
};

export function PublicViewManager({ program, onUpdate }: PublicViewManagerProps) {
    const config = program.publicView;
    const [previewDevice, setPreviewDevice] = useState<PreviewDevice>("desktop");

    function toggleField(field: keyof PublicViewConfig) {
        if (typeof config[field] === "boolean") {
            onUpdate({ ...config, [field]: !config[field] });
        }
    }

    function updateTextField(field: "heroTitle" | "heroDescription", value: string) {
        onUpdate({ ...config, [field]: value });
    }

    return (
        <div className="space-y-6">
            {/* Toggle + Status */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                        config.enabled ? "bg-emerald-500/10" : "bg-muted"
                    )}>
                        {config.enabled ? (
                            <Globe className="h-5 w-5 text-emerald-600" />
                        ) : (
                            <EyeOff className="h-5 w-5 text-muted-foreground" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold">Public Landing Page</h3>
                        <p className="text-xs text-muted-foreground">
                            {config.enabled ? "Visible to the public" : "Not published yet"}
                        </p>
                    </div>
                </div>
                <Button
                    variant={config.enabled ? "outline" : "default"}
                    size="sm"
                    onClick={() => toggleField("enabled")}
                    className={cn(
                        "rounded-xl gap-1.5",
                        config.enabled
                            ? "border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/5"
                            : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                    )}
                >
                    {config.enabled ? (
                        <>
                            <Eye className="h-3.5 w-3.5" />
                            Published
                        </>
                    ) : (
                        <>
                            <Globe className="h-3.5 w-3.5" />
                            Publish
                        </>
                    )}
                </Button>
            </div>

            <Separator />

            {/* Editor Panel */}
            <div className="grid gap-6 lg:grid-cols-5">
                {/* Left: Settings */}
                <div className="lg:col-span-2 space-y-5">
                    <div>
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Content
                        </Label>
                        <div className="space-y-3 mt-3">
                            <div>
                                <Label className="text-sm">Hero Title</Label>
                                <Input
                                    value={config.heroTitle || ""}
                                    onChange={(e) => updateTextField("heroTitle", e.target.value)}
                                    placeholder={program.name}
                                    className="mt-1.5 rounded-xl"
                                />
                            </div>
                            <div>
                                <Label className="text-sm">Hero Description</Label>
                                <textarea
                                    value={config.heroDescription || ""}
                                    onChange={(e) => updateTextField("heroDescription", e.target.value)}
                                    placeholder={program.description}
                                    className="mt-1.5 flex min-h-[80px] w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    rows={3}
                                />
                            </div>
                        </div>
                    </div>

                    <Separator />

                    <div>
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Visibility Toggles
                        </Label>
                        <div className="space-y-2 mt-3">
                            {[
                                { key: "showSponsors" as const, label: "Show Sponsors", desc: "Display sponsor badges" },
                                { key: "showTimeline" as const, label: "Show Timeline", desc: "Display program stages" },
                                { key: "showRegistration" as const, label: "Show Registration", desc: "Display CTA button" },
                            ].map(({ key, label, desc }) => (
                                <button
                                    key={key}
                                    onClick={() => toggleField(key)}
                                    className={cn(
                                        "w-full flex items-center justify-between p-3 rounded-xl border transition-all",
                                        config[key]
                                            ? "border-[#2563EB]/20 bg-[#2563EB]/5"
                                            : "border-border hover:border-border/80"
                                    )}
                                >
                                    <div className="text-left">
                                        <p className="text-sm font-medium">{label}</p>
                                        <p className="text-xs text-muted-foreground">{desc}</p>
                                    </div>
                                    <div className={cn(
                                        "w-9 h-5 rounded-full transition-colors relative",
                                        config[key] ? "bg-[#2563EB]" : "bg-muted"
                                    )}>
                                        <div className={cn(
                                            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
                                            config[key] ? "translate-x-4" : "translate-x-0.5"
                                        )} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Live Preview */}
                <div className="lg:col-span-3 space-y-3">
                    <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Preview
                        </Label>
                        <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                            {([
                                { key: "desktop", icon: Monitor },
                                { key: "tablet", icon: Tablet },
                                { key: "mobile", icon: Smartphone },
                            ] as const).map(({ key, icon: Icon }) => (
                                <button
                                    key={key}
                                    onClick={() => setPreviewDevice(key)}
                                    className={cn(
                                        "p-1.5 rounded-md transition-colors",
                                        previewDevice === key
                                            ? "bg-card text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Preview Container */}
                    <div className="preview-container mx-auto transition-all duration-300" style={{ maxWidth: deviceWidths[previewDevice] }}>
                        <div className="bg-white rounded-xl overflow-hidden">
                            {/* Preview Header */}
                            <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white p-6 sm:p-8">
                                <Badge className="bg-[#2563EB] text-white border-0 text-xs mb-3">
                                    {program.status === "live" ? "🔴 Live" : program.status}
                                </Badge>
                                <h1 className="text-lg sm:text-xl font-bold mb-2">
                                    {config.heroTitle || program.name}
                                </h1>
                                <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                                    {config.heroDescription || program.description}
                                </p>
                                {config.showRegistration && (
                                    <Button
                                        size="sm"
                                        className="mt-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl gap-1.5"
                                    >
                                        Register Now
                                        <ExternalLink className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>

                            {/* Preview Body */}
                            <div className="p-4 sm:p-6 space-y-4">
                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50">
                                        <CalendarDays className="h-4 w-4 text-[#2563EB]" />
                                        <div>
                                            <p className="text-[10px] text-muted-foreground">Duration</p>
                                            <p className="text-xs font-medium">
                                                {new Date(program.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                                {" → "}
                                                {new Date(program.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50">
                                        <Users className="h-4 w-4 text-emerald-600" />
                                        <div>
                                            <p className="text-[10px] text-muted-foreground">Participants</p>
                                            <p className="text-xs font-medium">{program.attendeeCount}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Timeline Preview */}
                                {config.showTimeline && program.timelineSteps.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-muted-foreground mb-2">Program Stages</p>
                                        <div className="flex items-center gap-1 flex-wrap">
                                            {[...program.timelineSteps]
                                                .sort((a, b) => a.order - b.order)
                                                .map((step: TimelineStep, i: number) => (
                                                    <div key={step.id} className="flex items-center gap-1">
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-medium">
                                                            {step.label}
                                                        </span>
                                                        {i < program.timelineSteps.length - 1 && (
                                                            <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
                                                        )}
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                )}

                                {/* Sponsors Preview */}
                                {config.showSponsors && program.sponsors.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-muted-foreground mb-2">
                                            <Tag className="h-3 w-3 inline mr-1" />
                                            Sponsors
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {program.sponsors.map((s) => (
                                                <Badge
                                                    key={s.name}
                                                    variant="secondary"
                                                    className="text-[10px] rounded-md"
                                                >
                                                    {s.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
