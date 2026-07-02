import { Suspense } from "react";
import { SearchConsole } from "@/features/admin/components/search-console";

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <SearchConsole />
    </Suspense>
  );
}
