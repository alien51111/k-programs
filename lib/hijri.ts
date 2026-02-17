/**
 * Hijri date utilities using Intl.DateTimeFormat with islamic-umalqura calendar.
 */

export function toHijri(dateStr: string): string {
    try {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(date);
    } catch {
        return dateStr;
    }
}

export function toHijriShort(dateStr: string): string {
    try {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return dateStr;
    }
}

export function formatDate(dateStr: string, hijri: boolean): string {
    if (hijri) return toHijri(dateStr);
    try {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(date);
    } catch {
        return dateStr;
    }
}

export function formatDateTime(dateStr: string, hijri: boolean): string {
    if (hijri) {
        return toHijri(dateStr) + " · " + new Intl.DateTimeFormat("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(new Date(dateStr));
    }
    try {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(date);
    } catch {
        return dateStr;
    }
}
