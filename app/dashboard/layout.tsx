"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { PageLoader } from "@/components/shared/page-loader";
import { useAuth } from "@/components/providers/auth-provider";
import { dashboardPath } from "@/lib/format";

const ROLE_SEGMENTS = ["vendor", "customer", "admin"];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }

    const segment = pathname.split("/")[2];
    if (ROLE_SEGMENTS.includes(segment) && segment !== user.role) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, pathname, router]);

  if (loading) {
    return <PageLoader label="Opening your dashboard…" />;
  }

  if (!user) {
    return <PageLoader label="Taking you to sign in…" />;
  }

  return <DashboardShell>{children}</DashboardShell>;
}
