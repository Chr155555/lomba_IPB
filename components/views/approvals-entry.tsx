"use client";

import { useSearchParams } from "next/navigation";
import { ApprovalsView } from "./approvals-view";

export function ApprovalsClientEntry() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  return <ApprovalsView key={id ?? "default"} initialId={id} />;
}
