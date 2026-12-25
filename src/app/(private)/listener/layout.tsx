import React from "react";
import type { Metadata } from "next";
import { RoleGuard } from "@/components/shared/auth/role-guard";

export const metadata: Metadata = { robots: { index: false } };

export default function ListenerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={["peer_listener"]}>{children}</RoleGuard>;
}
