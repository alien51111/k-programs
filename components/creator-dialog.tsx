"use client";

import { useForm, useFieldArray } from "react-hook-form";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Plus, X, Sparkles } from "lucide-react";
import type { Program, Event as EventType } from "@/lib/data";

// ── Program form ────────────────────────────────
interface ProgramFormValues {
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    registrationLink: string;
    customFields: { label: string; value: string }[];
}

// ── Event form ──────────────────────────────────
interface EventFormValues {
    name: string;
    description: string;
    date: string;
    programId: string;
    registrationLink: string;
    customFields: { label: string; value: string }[];
}

interface CreatorDialogProps {
    open: boolean;
    onClose: () => void;
    type: "program" | "event";
    programs?: Program[];    // For event program selector
    onCreateProgram?: (p: Program) => void;
    onCreateEvent?: (e: EventType) => void;
}

export function CreatorDialog({
    open,
    onClose,
    type,
    programs = [],
    onCreateProgram,
    onCreateEvent,
}: CreatorDialogProps) {
    const isProgram = type === "program";

    // Program form
    const programForm = useForm<ProgramFormValues>({
        defaultValues: {
            name: "",
            description: "",
            startDate: "",
            endDate: "",
            registrationLink: "",
            customFields: [],
        },
    });
    const programFields = useFieldArray({
        control: programForm.control,
        name: "customFields",
    });

    // Event form
    const eventForm = useForm<EventFormValues>({
        defaultValues: {
            name: "",
            description: "",
            date: "",
            programId: programs[0]?.id || "",
            registrationLink: "",
            customFields: [],
        },
    });
    const eventFields = useFieldArray({
        control: eventForm.control,
        name: "customFields",
    });

    const handleProgramSubmit = (data: ProgramFormValues) => {
        if (!data.name || !data.startDate) return;
        const newProgram: Program = {
            id: `prog-${Date.now()}`,
            name: data.name,
            description: data.description,
            startDate: new Date(data.startDate).toISOString(),
            endDate: data.endDate ? new Date(data.endDate).toISOString() : new Date(data.startDate).toISOString(),
            progress: 0,
            status: "draft",
            sponsors: [],
            attendeeCount: 0,
            capacity: 0,
            registrationLink: data.registrationLink,
            customFields: data.customFields
                .filter((f) => f.label && f.value)
                .map((f, i) => ({ id: `cf-${Date.now()}-${i}`, ...f })),
            timelineSteps: [
                { id: `step-${Date.now()}-1`, label: "Registration", order: 1 },
                { id: `step-${Date.now()}-2`, label: "Filtration", order: 2 },
                { id: `step-${Date.now()}-3`, label: "Sessions", order: 3 },
                { id: `step-${Date.now()}-4`, label: "Assignment", order: 4 },
            ],
            publicView: {
                enabled: false,
                showSponsors: true,
                showTimeline: true,
                showRegistration: true,
            },
            enabledStages: {
                registration: true,
                filtration: true,
                sessions: true,
                assignment: true,
            },
            collaborators: [],
        };
        onCreateProgram?.(newProgram);
        programForm.reset();
        programFields.remove();
        onClose();
    };

    const handleEventSubmit = (data: EventFormValues) => {
        if (!data.name || !data.date) return;
        const newEvent: EventType = {
            id: `evt-${Date.now()}`,
            programId: data.programId || programs[0]?.id || "prog-1",
            name: data.name,
            description: data.description,
            date: new Date(data.date).toISOString(),
            status: "draft",
            sponsors: [],
            attendeeCount: 0,
            registrationLink: data.registrationLink,
            customFields: data.customFields
                .filter((f) => f.label && f.value)
                .map((f, i) => ({ id: `cf-${Date.now()}-${i}`, ...f })),
        };
        onCreateEvent?.(newEvent);
        eventForm.reset();
        eventFields.remove();
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/10">
                            <Sparkles className="h-5 w-5 text-[#2563EB]" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg">
                                Create {isProgram ? "Program" : "Event"}
                            </DialogTitle>
                            <p className="text-sm text-muted-foreground">
                                Fill in the details below. Add custom fields for extra info.
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <Separator />

                {isProgram ? (
                    /* ── Program Form ─────────────────────── */
                    <form
                        onSubmit={programForm.handleSubmit(handleProgramSubmit)}
                        className="space-y-4 pt-2"
                    >
                        <div>
                            <Label>
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                {...programForm.register("name", { required: true })}
                                placeholder="Enter program name..."
                                className="mt-1.5 rounded-xl"
                            />
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                {...programForm.register("description")}
                                placeholder="Add a brief description..."
                                className="mt-1.5 rounded-xl min-h-[80px]"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>
                                    Start Date <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    type="datetime-local"
                                    {...programForm.register("startDate", { required: true })}
                                    className="mt-1.5 rounded-xl"
                                />
                            </div>
                            <div>
                                <Label>End Date</Label>
                                <Input
                                    type="datetime-local"
                                    {...programForm.register("endDate")}
                                    className="mt-1.5 rounded-xl"
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Registration Link</Label>
                            <Input
                                {...programForm.register("registrationLink")}
                                placeholder="https://..."
                                className="mt-1.5 rounded-xl"
                            />
                        </div>

                        {/* Dynamic custom fields */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <Label>Custom Fields</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        programFields.append({ label: "", value: "" })
                                    }
                                    className="text-[#2563EB] hover:text-[#1D4ED8] text-xs"
                                >
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                    Add Field
                                </Button>
                            </div>
                            {programFields.fields.map((field, i) => (
                                <div key={field.id} className="flex gap-2 mb-2">
                                    <Input
                                        {...programForm.register(`customFields.${i}.label`)}
                                        placeholder="Label (e.g. Sponsor)"
                                        className="rounded-xl flex-1"
                                    />
                                    <Input
                                        {...programForm.register(`customFields.${i}.value`)}
                                        placeholder="Value"
                                        className="rounded-xl flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => programFields.remove(i)}
                                        className="shrink-0 text-muted-foreground hover:text-red-500"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="rounded-xl"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl"
                            >
                                Create Program
                            </Button>
                        </div>
                    </form>
                ) : (
                    /* ── Event Form ───────────────────────── */
                    <form
                        onSubmit={eventForm.handleSubmit(handleEventSubmit)}
                        className="space-y-4 pt-2"
                    >
                        <div>
                            <Label>
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                {...eventForm.register("name", { required: true })}
                                placeholder="Enter event name..."
                                className="mt-1.5 rounded-xl"
                            />
                        </div>

                        <div>
                            <Label>
                                Parent Program <span className="text-red-500">*</span>
                            </Label>
                            <select
                                {...eventForm.register("programId")}
                                className="mt-1.5 flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                {programs.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                {...eventForm.register("description")}
                                placeholder="Add a brief description..."
                                className="mt-1.5 rounded-xl min-h-[80px]"
                            />
                        </div>

                        <div>
                            <Label>
                                Date & Time <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="datetime-local"
                                {...eventForm.register("date", { required: true })}
                                className="mt-1.5 rounded-xl"
                            />
                        </div>

                        <div>
                            <Label>Registration Link</Label>
                            <Input
                                {...eventForm.register("registrationLink")}
                                placeholder="https://..."
                                className="mt-1.5 rounded-xl"
                            />
                        </div>

                        {/* Dynamic custom fields */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <Label>Custom Fields</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        eventFields.append({ label: "", value: "" })
                                    }
                                    className="text-[#2563EB] hover:text-[#1D4ED8] text-xs"
                                >
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                    Add Field
                                </Button>
                            </div>
                            {eventFields.fields.map((field, i) => (
                                <div key={field.id} className="flex gap-2 mb-2">
                                    <Input
                                        {...eventForm.register(`customFields.${i}.label`)}
                                        placeholder="Label (e.g. Speaker)"
                                        className="rounded-xl flex-1"
                                    />
                                    <Input
                                        {...eventForm.register(`customFields.${i}.value`)}
                                        placeholder="Value"
                                        className="rounded-xl flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => eventFields.remove(i)}
                                        className="shrink-0 text-muted-foreground hover:text-red-500"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="rounded-xl"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl"
                            >
                                Create Event
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
