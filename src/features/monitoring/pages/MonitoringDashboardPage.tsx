"use client";

import React, { useState, memo } from "react";
import { LazyBarChart } from "@/components/charts/LazyCharts";
import { AlertTriangle, Activity, Zap, RefreshCw, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChartTheme } from "@/hooks/useChartTheme";
import { PendingApprovalModal } from "@/components/auth/PendingApprovalModal";
import { useLineApproval } from "@/lib/auth/hooks/useLineApproval";
import { useQuery } from "@tanstack/react-query";

const MONITORING_TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Bangkok",
});
const MONITORING_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "Asia/Bangkok",
});

interface MonitoringData {
  timestamp: string;
  systemHealth: {
    status: "healthy" | "degraded" | "unhealthy";
    score: number;
    uptime: number;
    lastCheck: string;
  };
  metrics: {
    responseTime: number;
    memoryUsage: {
      used: number;
      total: number;
      percentage: number;
    };
    diskUsage: {
      used: number;
      total: number;
      percentage: number;
    };
    databaseConnections: number;
    activeUsers: number;
    requestsPerMinute: number;
  };
  services: {
    database: boolean;
    authentication: boolean;
    lineIntegration: boolean;
    cronJobs: boolean;
    rateLimit: boolean;
  };
  processes: Array<{
    name: string;
    status: "running" | "stopped" | "unknown";
    pid?: number;
    memoryUsage?: number;
    cpuUsage?: number;
  }>;
  recentLogs: Array<{
    timestamp: string;
    level: "info" | "warn" | "error" | "debug";
    message: string;
    source: string;
  }>;
  alerts: Array<{
    id: string;
    level: "info" | "warning" | "error" | "critical";
    message: string;
    timestamp: string;
    acknowledged: boolean;
  }>;
  recommendations: string[];
}

const STATUS_MAP = {
  healthy: {
    label: "ปกติ",
    color: "text-emerald-600 dark:text-emerald-400",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  },
  degraded: {
    label: "บางส่วน",
    color: "text-amber-600 dark:text-amber-400",
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  },
  unhealthy: {
    label: "มีปัญหา",
    color: "text-red-600 dark:text-red-400",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  },
} as const;

const SERVICE_LABELS: Record<string, string> = {
  database: "ฐานข้อมูล",
  authentication: "การยืนยันตัวตน",
  lineIntegration: "LINE",
  cronJobs: "Cron Jobs",
  rateLimit: "Rate Limit",
};

const ALERT_LEVEL_MAP = {
  critical: {
    label: "วิกฤต",
    classes: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
    iconClass: "text-red-500",
  },
  error: {
    label: "ผิดพลาด",
    classes: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
    iconClass: "text-red-500",
  },
  warning: {
    label: "เตือน",
    classes:
      "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
    iconClass: "text-amber-500",
  },
  info: {
    label: "แจ้งเตือน",
    classes:
      "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30",
    iconClass: "text-blue-500",
  },
} as const;

const LOG_LEVEL_MAP = {
  error: {
    dotClass: "bg-red-500",
    badgeClass: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  },
  warn: {
    dotClass: "bg-amber-500",
    badgeClass:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  },
  info: {
    dotClass: "bg-blue-500",
    badgeClass:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },
  debug: {
    dotClass: "bg-muted-foreground/40",
    badgeClass: "bg-muted text-muted-foreground",
  },
} as const;

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}วัน ${hours}ชม.`;
  if (hours > 0) return `${hours}ชม. ${minutes}นาที`;
  return `${minutes}นาที`;
}

const OverviewCard = memo(function OverviewCard({
  label,
  value,
  sub,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  iconClass?: string;
}) {
  return (
    <div className="bg-card rounded-xl border p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs font-medium">{label}</p>
          <p className="text-foreground font-mono text-xl font-semibold">
            {value}
          </p>
          {sub && <p className="text-muted-foreground text-xs">{sub}</p>}
        </div>
        <Icon
          className={cn(
            "h-5 w-5 shrink-0",
            iconClass ?? "text-muted-foreground",
          )}
        />
      </div>
    </div>
  );
});

const ResourceChart = memo(function ResourceChart({
  memory,
  disk,
}: {
  memory: number;
  disk: number;
}) {
  const { isDark } = useChartTheme();

  return (
    <div className="bg-card rounded-xl border p-5">
      <h3 className="text-muted-foreground mb-3 text-sm font-medium">
        การใช้ทรัพยากร
      </h3>
      <div className="h-56">
        <LazyBarChart
          labels={["หน่วยความจำ", "ดิสก์"]}
          series={[
            {
              label: "การใช้งาน %",
              values: [memory, disk],
              color: isDark ? "#38bdf8" : "#0ea5e9",
            },
          ]}
          barColors={[
            isDark ? "rgba(56, 189, 248, 0.75)" : "rgba(14, 165, 233, 0.7)",
            isDark ? "rgba(167, 139, 250, 0.75)" : "rgba(124, 58, 237, 0.7)",
          ]}
          yMax={100}
          formatValue={(value) => `${value}%`}
          showLegend={false}
          ariaLabel="กราฟแท่งการใช้ทรัพยากรหน่วยความจำและดิสก์"
        />
      </div>
    </div>
  );
});

const ServicesGrid = memo(function ServicesGrid({
  services,
}: {
  services: MonitoringData["services"];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {Object.entries(services).map(([key, online]) => {
        return (
          <div
            key={key}
            className="bg-card flex items-center gap-2.5 rounded-xl border px-3.5 py-3"
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 rounded-full",
                online ? "bg-emerald-500" : "bg-red-500",
              )}
            />
            <span className="text-foreground text-xs font-medium">
              {SERVICE_LABELS[key] ?? key}
            </span>
            {!online && (
              <span className="text-xs font-medium text-red-700 dark:text-red-300">
                ขัดข้อง
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
});

const AlertsList = memo(function AlertsList({
  alerts,
}: {
  alerts: MonitoringData["alerts"];
}) {
  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const cfg = ALERT_LEVEL_MAP[alert.level] ?? ALERT_LEVEL_MAP.info;
        return (
          <div
            key={alert.id}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-3.5",
              cfg.classes,
            )}
          >
            <AlertTriangle
              className={cn("mt-0.5 h-4 w-4 shrink-0", cfg.iconClass)}
            />
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-sm font-medium">
                {alert.message}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {MONITORING_TIMESTAMP_FORMATTER.format(
                  new Date(alert.timestamp),
                )}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                cfg.classes.includes("amber")
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                  : cfg.classes.includes("red")
                    ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
              )}
            >
              {cfg.label}
            </span>
          </div>
        );
      })}
    </div>
  );
});

const LogTable = memo(function LogTable({
  logs,
}: {
  logs: MonitoringData["recentLogs"];
}) {
  return (
    <div className="max-h-64 overflow-y-auto rounded-xl border">
      {logs.map((log) => {
        const cfg = LOG_LEVEL_MAP[log.level] ?? LOG_LEVEL_MAP.debug;
        return (
          <div
            key={`${log.timestamp}-${log.source}-${log.level}-${log.message}`}
            className="bg-card flex items-start gap-3 border-b px-4 py-3 last:border-b-0"
          >
            <span
              className={cn(
                "mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full",
                cfg.dotClass,
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-sm">{log.message}</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                <span className="mr-3">{log.source}</span>
                {MONITORING_TIMESTAMP_FORMATTER.format(new Date(log.timestamp))}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]",
                cfg.badgeClass,
              )}
            >
              {log.level}
            </span>
          </div>
        );
      })}
    </div>
  );
});

/** fetch ล้วน ไม่แตะ state — apply เป็นหน้าที่ของผู้เรียก (effect/button) */
const loadDashboard = async (): Promise<MonitoringData> => {
  const response = await fetch("/api/monitoring/dashboard");
  if (!response.ok) throw new Error("ไม่สามารถโหลดข้อมูลได้");
  return (await response.json()) as MonitoringData;
};

export function MonitoringDashboardPage() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const { mounted } = useChartTheme();
  const { needsApproval } = useLineApproval();

  // โหลด + auto refresh ผ่าน TanStack Query — ไม่จัดการ fetch lifecycle เอง
  const dashboardQuery = useQuery({
    queryKey: ["monitoring-dashboard"] as const,
    queryFn: loadDashboard,
    refetchInterval: autoRefresh ? 30_000 : false,
    refetchIntervalInBackground: true,
    retry: 1,
  });

  const monitoringData = dashboardQuery.data ?? null;
  const loading = dashboardQuery.isPending;
  const error = dashboardQuery.isError
    ? dashboardQuery.error instanceof Error
      ? dashboardQuery.error.message
      : "เกิดข้อผิดพลาด"
    : null;
  const lastUpdateText = dashboardQuery.dataUpdatedAt
    ? MONITORING_TIME_FORMATTER.format(dashboardQuery.dataUpdatedAt)
    : null;

  const fetchMonitoringData = () => void dashboardQuery.refetch();

  if (!mounted || loading) {
    return (
      <>
        <PendingApprovalModal open={needsApproval} />
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="border-muted border-t-primary h-6 w-6 animate-spin rounded-full border-2" />
            <p className="text-muted-foreground text-sm">
              กำลังโหลดข้อมูลระบบ...
            </p>
          </div>
        </div>
      </>
    );
  }

  const statusCfg = monitoringData
    ? (STATUS_MAP[monitoringData.systemHealth.status] ?? STATUS_MAP.healthy)
    : STATUS_MAP.healthy;

  return (
    <>
      <PendingApprovalModal open={needsApproval} />

      <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 sm:px-6">
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-foreground text-lg font-semibold">
                ตรวจสอบระบบ
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {lastUpdateText && (
                <span className="text-muted-foreground hidden text-xs sm:inline">
                  {lastUpdateText}
                </span>
              )}
              <button
                onClick={fetchMonitoringData}
                className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5 transition-colors"
                aria-label="รีเฟรชข้อมูล"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <label className="text-muted-foreground flex cursor-pointer items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded"
                />
                <span>รีเฟรชอัตโนมัติ</span>
              </label>
            </div>
          </div>
        </header>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/30">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="text-sm text-red-700 dark:text-red-300">
              {error}
            </span>
          </div>
        )}

        {monitoringData && (
          <div className="space-y-6">
            <section>
              <h2 className="text-foreground mb-3 text-lg font-semibold">
                ภาพรวม
              </h2>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                <OverviewCard
                  label="สถานะระบบ"
                  value={statusCfg.label}
                  sub={`คะแนน ${monitoringData.systemHealth.score}/100`}
                  icon={Activity}
                  iconClass={statusCfg.color}
                />
                <OverviewCard
                  label="ระยะเวลาทำงาน"
                  value={formatUptime(monitoringData.systemHealth.uptime)}
                  sub="นับจากรีสตาร์ทล่าสุด"
                  icon={Clock}
                />
                <OverviewCard
                  label="เวลาตอบสนอง"
                  value={`${monitoringData.metrics.responseTime}ms`}
                  icon={Zap}
                />
              </div>
            </section>

            <section>
              <ResourceChart
                memory={monitoringData.metrics.memoryUsage.percentage}
                disk={monitoringData.metrics.diskUsage.percentage}
              />
            </section>

            <section>
              <h2 className="text-foreground mb-3 text-lg font-semibold">
                บริการ
              </h2>
              <ServicesGrid services={monitoringData.services} />
            </section>

            {monitoringData.alerts.length > 0 && (
              <section>
                <h2 className="text-foreground mb-3 text-lg font-semibold">
                  แจ้งเตือน ({monitoringData.alerts.length})
                </h2>
                <AlertsList alerts={monitoringData.alerts} />
              </section>
            )}

            <section>
              <h2 className="text-foreground mb-3 text-lg font-semibold">
                บันทึกล่าสุด
              </h2>
              <LogTable logs={monitoringData.recentLogs} />
            </section>

            {monitoringData.recommendations.length > 0 && (
              <section>
                <h2 className="text-foreground mb-3 text-lg font-semibold">
                  ข้อเสนอแนะ
                </h2>
                <div className="bg-card rounded-xl border p-5">
                  <ul className="text-foreground list-disc space-y-1.5 pl-5 text-sm">
                    {monitoringData.recommendations.map((rec) => (
                      <li key={rec}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
