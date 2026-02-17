import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AppProvider } from "@/lib/context";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "Pro Manager — Programs & Events Management",
  description:
    "A professional dashboard for managing programs, events, and people in the Iraqi professional market.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body
        className={`${inter.variable} ${ibmPlexArabic.variable} font-sans antialiased`}
      >
        <AppProvider>
          <DashboardShell>{children}</DashboardShell>
        </AppProvider>
      </body>
    </html>
  );
}
