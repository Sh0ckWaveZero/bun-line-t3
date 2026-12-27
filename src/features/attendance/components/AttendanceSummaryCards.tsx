"use client";

import React from "react";
import type {
  MonthlyAttendanceReport,
  AttendanceSummaryCardsProps,
} from "@/lib/types";
import { roundToOneDecimal } from "@/lib/utils/number";
import { cn } from "@/lib/utils";
import {
  SUMMARY_CARD_SPANS,
  SUMMARY_GRID_CLASS,
} from "@/features/attendance/constants/summary-grid";

interface SummaryItemData {
  label: string;
  value: string;
  sublabel?: string;
}

export const AttendanceSummaryCards: React.FC<AttendanceSummaryCardsProps> = ({
  report,
}) => {
  const items: SummaryItemData[] = [
    {
      label: "วันที่ทำงาน",
      value: `${report.totalDaysWorked}`,
      sublabel: `จาก ${report.workingDaysInMonth} วัน`,
    },
    {
      label: "ชั่วโมงรวม",
      value: `${roundToOneDecimal(report.totalHoursWorked)}`,
      sublabel: "ชั่วโมง",
    },
    {
      label: "อัตราการเข้างาน",
      value: `${roundToOneDecimal(report.attendanceRate)}%`,
    },
    {
      label: "เฉลี่ย/วัน",
      value: `${roundToOneDecimal(report.averageHoursPerDay)}`,
      sublabel: "ชั่วโมง",
    },
    {
      label: "ครบเวลา",
      value: `${roundToOneDecimal(report.complianceRate)}%`,
      sublabel: `${report.completeDays} วัน ครบ 9 ชม.`,
    },
  ];

  return (
    <div
      className={cn(
        SUMMARY_GRID_CLASS,
        "border-b border-slate-200 px-5 py-5 sm:px-6 dark:border-white/[0.08]",
      )}
      role="region"
      aria-label="สรุปข้อมูลการเข้างาน"
    >
      {items.map((item, index) => (
        <SummaryItem
          key={item.label}
          label={item.label}
          value={item.value}
          sublabel={item.sublabel}
          className={SUMMARY_CARD_SPANS[index]}
        />
      ))}
    </div>
  );
};

const SummaryItem: React.FC<SummaryItemData & { className?: string }> = ({
  label,
  value,
  sublabel,
  className,
}) => (
  <div className={className}>
    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-1 font-mono text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
      {value}
    </p>
    {sublabel && (
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        {sublabel}
      </p>
    )}
  </div>
);
