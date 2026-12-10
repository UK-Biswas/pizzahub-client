"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageLoader } from "@/components/shared/page-loader";
import { useAuth } from "@/components/providers/auth-provider";
import { dashboardPath } from "@/lib/format";

export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, router]);

  return <PageLoader label="Loading your workspace…" />;
}
