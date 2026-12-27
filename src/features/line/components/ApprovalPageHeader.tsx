import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function ApprovalPageHeader({
  isFetchingList,
  onRefresh,
}: {
  isFetchingList: boolean;
  onRefresh: () => void;
}) {
  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold text-slate-950 dark:text-white">
        คำขอใช้งาน LINE
      </h1>

      <button
        type="button"
        onClick={onRefresh}
        aria-label="รีเฟรชรายการคำขออนุมัติ"
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none dark:border-white/[0.1] dark:bg-[#151719] dark:text-slate-200 dark:hover:bg-white/[0.06]"
      >
        <RefreshCw
          className={cn(
            "size-4 motion-reduce:animate-none",
            isFetchingList && "animate-spin",
          )}
          aria-hidden="true"
        />
        รีเฟรช
      </button>
    </header>
  );
}
