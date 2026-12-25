import React from "react";
import type { Metadata } from "next";
import { RoleGuard } from "@/components/shared/auth/role-guard";

export const metadata: Metadata = { robots: { index: false } };

export default function CounselorLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={["counselor"]}>{children}</RoleGuard>;
}
