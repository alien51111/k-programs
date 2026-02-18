"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Shield,
    ShieldCheck,
    UserPlus,
    Pencil,
    Trash2,
    Search,
    Lock,
    KeyRound,
    AlertTriangle,
} from "lucide-react";
import { useApp } from "@/lib/context";
import { cn } from "@/lib/utils";
import type { Account, Role } from "@/lib/data";

const roleConfig: Record<Role, { label: string; class: string; icon: typeof Shield; description: string }> = {
    superadmin: { label: "Super Admin", class: "badge-superadmin", icon: ShieldCheck, description: "Full access to all resources" },
    admin: { label: "Admin", class: "badge-admin", icon: Shield, description: "Manage programs, events, and people" },
    moderator: { label: "Moderator", class: "badge-moderator", icon: KeyRound, description: "Read access + limited editing" },
    participant: { label: "Participant", class: "badge-participant", icon: Lock, description: "Read-only access" },
};

const permissionGroups = [
    {
        group: "Programs",
        permissions: [
            { key: "programs:read", label: "View Programs" },
            { key: "programs:write", label: "Create & Edit Programs" },
            { key: "programs:delete", label: "Delete Programs" },
        ],
    },
    {
        group: "Events",
        permissions: [
            { key: "events:read", label: "View Events" },
            { key: "events:write", label: "Create & Edit Events" },
            { key: "events:delete", label: "Delete Events" },
        ],
    },
    {
        group: "People",
        permissions: [
            { key: "people:read", label: "View People" },
            { key: "people:write", label: "Edit People" },
            { key: "people:delete", label: "Delete People" },
        ],
    },
    {
        group: "Admin",
        permissions: [
            { key: "accounts:*", label: "Manage Accounts" },
            { key: "public:*", label: "Manage Public Pages" },
        ],
    },
];

export default function SettingsPage() {
    const { state, dispatch } = useApp();
    const { accounts } = state;

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<Account | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // Form state
    const [formName, setFormName] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formRole, setFormRole] = useState<Role>("participant");
    const [formPermissions, setFormPermissions] = useState<Set<string>>(new Set());

    const filtered = useMemo(() => {
        return accounts.filter((a) => {
            const matchesSearch =
                a.name.toLowerCase().includes(search.toLowerCase()) ||
                a.email.toLowerCase().includes(search.toLowerCase());
            const matchesRole = roleFilter === "all" || a.role === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [accounts, search, roleFilter]);

    const roleCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        for (const a of accounts) {
            counts[a.role] = (counts[a.role] || 0) + 1;
        }
        return counts;
    }, [accounts]);

    function openCreateDialog() {
        setEditingAccount(null);
        setFormName("");
        setFormEmail("");
        setFormRole("participant");
        setFormPermissions(new Set(["programs:read", "events:read"]));
        setEditDialogOpen(true);
    }

    function openEditDialog(account: Account) {
        setEditingAccount(account);
        setFormName(account.name);
        setFormEmail(account.email);
        setFormRole(account.role);
        setFormPermissions(new Set(account.permissions));
        setEditDialogOpen(true);
    }

    function handleSave() {
        if (!formName.trim() || !formEmail.trim()) return;

        if (editingAccount) {
            dispatch({
                type: "UPDATE_ACCOUNT",
                payload: {
                    ...editingAccount,
                    name: formName.trim(),
                    email: formEmail.trim(),
                    role: formRole,
                    permissions: Array.from(formPermissions),
                },
            });
        } else {
            dispatch({
                type: "ADD_ACCOUNT",
                payload: {
                    id: `acc-${Date.now()}`,
                    name: formName.trim(),
                    email: formEmail.trim(),
                    role: formRole,
                    permissions: Array.from(formPermissions),
                },
            });
        }
        setEditDialogOpen(false);
    }

    function handleDelete(id: string) {
        dispatch({ type: "DELETE_ACCOUNT", payload: id });
        setDeleteConfirm(null);
    }

    function togglePermission(perm: string) {
        const next = new Set(formPermissions);
        if (next.has(perm)) next.delete(perm);
        else next.add(perm);
        setFormPermissions(next);
    }

    function hasWildcard(key: string) {
        const domain = key.split(":")[0];
        return formPermissions.has(`${domain}:*`);
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage team access, roles, and permissions.
                    </p>
                </div>
                <Button
                    onClick={openCreateDialog}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl shadow-lg shadow-blue-500/20"
                >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Team Member
                </Button>
            </div>

            {/* Role Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(Object.keys(roleConfig) as Role[]).map((role) => {
                    const cfg = roleConfig[role];
                    const RoleIcon = cfg.icon;
                    return (
                        <button
                            key={role}
                            onClick={() => setRoleFilter(roleFilter === role ? "all" : role)}
                            className={cn(
                                "flex items-center gap-3 p-4 rounded-2xl border transition-all text-left",
                                roleFilter === role
                                    ? "border-[#2563EB]/30 bg-[#2563EB]/5 shadow-md"
                                    : "border-border bg-card hover:border-border/80 hover:shadow-sm"
                            )}
                        >
                            <div className={cn(
                                "flex h-10 w-10 items-center justify-center rounded-xl",
                                role === "superadmin" && "bg-amber-500/10",
                                role === "admin" && "bg-[#2563EB]/10",
                                role === "moderator" && "bg-emerald-500/10",
                                role === "participant" && "bg-muted"
                            )}>
                                <RoleIcon className={cn(
                                    "h-5 w-5",
                                    role === "superadmin" && "text-amber-600",
                                    role === "admin" && "text-[#2563EB]",
                                    role === "moderator" && "text-emerald-600",
                                    role === "participant" && "text-muted-foreground"
                                )} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">{cfg.label}</p>
                                <p className="text-xs text-muted-foreground">
                                    {roleCounts[role] || 0} member{(roleCounts[role] || 0) !== 1 ? "s" : ""}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Search team members..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 rounded-xl bg-card border-border"
                />
            </div>

            {/* Accounts Table */}
            <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="font-semibold">Member</TableHead>
                                <TableHead className="font-semibold">Email</TableHead>
                                <TableHead className="font-semibold">Role</TableHead>
                                <TableHead className="font-semibold">Permissions</TableHead>
                                <TableHead className="font-semibold w-[100px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                        No team members found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((account) => {
                                    const cfg = roleConfig[account.role];
                                    return (
                                        <TableRow key={account.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold text-white shrink-0",
                                                        account.role === "superadmin" && "bg-gradient-to-br from-amber-500 to-amber-600",
                                                        account.role === "admin" && "bg-gradient-to-br from-[#2563EB] to-[#7C3AED]",
                                                        account.role === "moderator" && "bg-gradient-to-br from-emerald-500 to-emerald-600",
                                                        account.role === "participant" && "bg-gradient-to-br from-slate-400 to-slate-500",
                                                    )}>
                                                        {account.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                                                    </div>
                                                    <span className="font-medium text-sm">{account.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-sm">
                                                {account.email}
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn(
                                                    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                                                    cfg.class
                                                )}>
                                                    {cfg.label}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                    {account.permissions.slice(0, 3).map((p) => (
                                                        <Badge key={p} variant="secondary" className="text-[10px] rounded-md">
                                                            {p}
                                                        </Badge>
                                                    ))}
                                                    {account.permissions.length > 3 && (
                                                        <Badge variant="secondary" className="text-[10px] rounded-md">
                                                            +{account.permissions.length - 3}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => openEditDialog(account)}
                                                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    {account.role !== "superadmin" && (
                                                        <button
                                                            onClick={() => setDeleteConfirm(account.id)}
                                                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Create/Edit Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-[520px] rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingAccount ? "Edit Team Member" : "Add Team Member"}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-5 py-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label className="text-sm">Full Name</Label>
                                <Input
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    placeholder="e.g. Noor Ibrahim"
                                    className="mt-1.5 rounded-xl"
                                />
                            </div>
                            <div>
                                <Label className="text-sm">Email</Label>
                                <Input
                                    value={formEmail}
                                    onChange={(e) => setFormEmail(e.target.value)}
                                    placeholder="e.g. noor@kapita.iq"
                                    className="mt-1.5 rounded-xl"
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Role selector */}
                        <div>
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Role
                            </Label>
                            <div className="grid grid-cols-2 gap-2 mt-2">
                                {(Object.keys(roleConfig) as Role[]).map((role) => {
                                    const cfg = roleConfig[role];
                                    const RoleIcon = cfg.icon;
                                    return (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setFormRole(role)}
                                            className={cn(
                                                "flex items-center gap-2 p-3 rounded-xl border transition-all text-left",
                                                formRole === role
                                                    ? "border-[#2563EB] bg-[#2563EB]/5"
                                                    : "border-border hover:border-border/80"
                                            )}
                                        >
                                            <RoleIcon className={cn("h-4 w-4", formRole === role ? "text-[#2563EB]" : "text-muted-foreground")} />
                                            <div>
                                                <p className="text-sm font-medium">{cfg.label}</p>
                                                <p className="text-[10px] text-muted-foreground">{cfg.description}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <Separator />

                        {/* Permissions */}
                        <div>
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Permissions
                            </Label>
                            <div className="space-y-4 mt-3">
                                {permissionGroups.map(({ group, permissions }) => (
                                    <div key={group}>
                                        <p className="text-xs font-medium text-muted-foreground mb-2">{group}</p>
                                        <div className="space-y-1">
                                            {permissions.map(({ key, label }) => {
                                                const isWild = hasWildcard(key);
                                                const checked = formPermissions.has(key) || isWild;
                                                return (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => !isWild && togglePermission(key)}
                                                        className={cn(
                                                            "w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors",
                                                            checked ? "bg-[#2563EB]/5" : "hover:bg-muted/50",
                                                            isWild && "opacity-60 cursor-default"
                                                        )}
                                                    >
                                                        <span className="text-sm">{label}</span>
                                                        <div className={cn(
                                                            "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                                                            checked ? "bg-[#2563EB] border-[#2563EB]" : "border-border"
                                                        )}>
                                                            {checked && (
                                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setEditDialogOpen(false)} className="rounded-xl">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!formName.trim() || !formEmail.trim()}
                            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl"
                        >
                            {editingAccount ? "Save Changes" : "Add Member"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <DialogContent className="sm:max-w-[400px] rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Remove Team Member
                        </DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground py-3">
                        This action cannot be undone. The team member will lose access to the dashboard immediately.
                    </p>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setDeleteConfirm(null)} className="rounded-xl">
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
                            className="rounded-xl"
                        >
                            Remove Member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
