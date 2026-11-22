import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { KaderTabs } from "./KaderNav";

export default async function KaderLayout({ children }: { children: React.ReactNode }) {
  await requireUser(["kader", "bidan", "admin"]);
  return (
    <div>
      <Suspense fallback={null}>
        <KaderTabs />
      </Suspense>
      {children}
    </div>
  );
}
