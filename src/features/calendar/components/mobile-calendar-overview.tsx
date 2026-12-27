import { format } from "date-fns";
import { th } from "date-fns/locale";

interface MobileCalendarOverviewProps {
  holidayCount: number;
  leaveCount: number;
  wfhCount: number;
  onsiteCount: number;
  todayEvent: Date | undefined;
}

export function MobileCalendarOverview({
  holidayCount,
  leaveCount,
  wfhCount,
  onsiteCount,
  todayEvent,
}: MobileCalendarOverviewProps) {
  return (
    <section
      id="mobile-calendar-overview"
      className="border-border bg-card overflow-hidden rounded-xl border"
      aria-label="ภาพรวมเดือน"
    >
      <div
        id="mobile-calendar-stats"
        className="divide-border grid grid-cols-5 divide-x"
      >
        <div id="mobile-calendar-stat-today" className="px-2 py-2.5">
          <p className="text-muted-foreground text-[10px] font-medium">วันนี้</p>
          <p className="text-foreground mt-0.5 truncate text-sm font-bold">
            {todayEvent
              ? format(todayEvent, "d MMM", { locale: th })
              : "นอกเดือนนี้"}
          </p>
        </div>
        <div id="mobile-calendar-stat-holidays" className="px-2 py-2.5">
          <p className="text-muted-foreground text-[10px] font-medium">
            วันหยุด
          </p>
          <p className="text-destructive mt-0.5 text-sm font-bold">
            {holidayCount} รายการ
          </p>
        </div>
        <div id="mobile-calendar-stat-leaves" className="px-2 py-2.5">
          <p className="text-muted-foreground text-[10px] font-medium">วันลา</p>
          <p className="text-primary mt-0.5 text-sm font-bold">
            {leaveCount} รายการ
          </p>
        </div>
        <div id="mobile-calendar-stat-wfh" className="px-2 py-2.5">
          <p className="text-muted-foreground text-[10px] font-medium">WFH</p>
          <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {wfhCount} รายการ
          </p>
        </div>
        <div id="mobile-calendar-stat-onsite" className="px-2 py-2.5">
          <p className="text-muted-foreground text-[10px] font-medium">
            On Site
          </p>
          <p className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-300">
            {onsiteCount} รายการ
          </p>
        </div>
      </div>
    </section>
  );
}
