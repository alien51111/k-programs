"use client";

import type { Person, Program, Event } from "@/lib/data";

export async function exportToExcel(
    people: Person[],
    programs: Program[],
    events: Event[]
) {
    const XLSX = await import("xlsx");

    const programMap = Object.fromEntries(programs.map((p) => [p.id, p.name]));
    const eventMap = Object.fromEntries(events.map((e) => [e.id, e.name]));

    const rows = people.map((p) => ({
        Name: p.name,
        Email: p.email,
        Phone: p.phone,
        "Job Title": p.jobTitle,
        Company: p.company,
        Programs: p.attendedPrograms.map((id) => programMap[id] || id).join(", "),
        Events: p.attendedEvents.map((id) => eventMap[id] || id).join(", "),
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance Report");

    // Auto-size columns
    const colWidths = Object.keys(rows[0] || {}).map((key) => ({
        wch: Math.max(
            key.length,
            ...rows.map((r) => String((r as Record<string, string>)[key] || "").length)
        ),
    }));
    ws["!cols"] = colWidths;

    XLSX.writeFile(wb, "attendance-report.xlsx");
}

export async function exportToPDF(
    people: Person[],
    programs: Program[],
    events: Event[]
) {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const programMap = Object.fromEntries(programs.map((p) => [p.id, p.name]));
    const eventMap = Object.fromEntries(events.map((e) => [e.id, e.name]));

    const doc = new jsPDF({ orientation: "landscape" });

    // Title
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text("Attendance Report", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleDateString("en-US", { dateStyle: "full" })}`, 14, 30);

    const rows = people.map((p) => [
        p.name,
        p.email,
        p.phone,
        p.jobTitle,
        p.company,
        p.attendedPrograms.map((id) => programMap[id] || id).join(", "),
        p.attendedEvents.map((id) => eventMap[id] || id).join(", "),
    ]);

    autoTable(doc, {
        startY: 36,
        head: [["Name", "Email", "Phone", "Job Title", "Company", "Programs", "Events"]],
        body: rows,
        theme: "grid",
        headStyles: {
            fillColor: [15, 23, 42],
            textColor: [255, 255, 255],
            fontSize: 8,
        },
        bodyStyles: { fontSize: 7 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        styles: { cellPadding: 3 },
    });

    doc.save("attendance-report.pdf");
}
