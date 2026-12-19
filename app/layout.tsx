import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BillWise AI — Smart Utility Bill Auditor",
  description:
    "AI-powered electricity and water bill auditor for households. Verify meter readings, recalculate tariffs, and generate evidence-backed complaints.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
