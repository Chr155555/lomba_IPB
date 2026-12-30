import { Suspense } from "react";
import { ApprovalsClientEntry } from "@/components/views/approvals-entry";

export default function ApprovalsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-3xl border border-[#E7E5E4] bg-white" />
      }
    >
      <ApprovalsClientEntry />
    </Suspense>
  );
}
