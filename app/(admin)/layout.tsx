import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAdminEnabled } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Portfolio editor",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminEnabled) notFound();

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
