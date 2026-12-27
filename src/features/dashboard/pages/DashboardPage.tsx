"use client";

import { PendingApprovalModal } from "@/components/auth/PendingApprovalModal";
import { useSession } from "@/lib/auth/client";
import { useLineApproval } from "@/lib/auth/hooks/useLineApproval";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bitcoin,
  Calendar,
  FileText,
  MessageSquare,
  Scale,
  Wallet,
  Wrench,
} from "lucide-react";

interface ActionItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  category: string;
  colorClass: string;
  bgClass: string;
  hoverClass: string;
}

const getDisplayIdentity = (user?: {
  email?: string | null;
  lineUserId?: string | null;
}) => {
  const email = user?.email?.trim();
  if (email && !email.toLowerCase().endsWith("@line.local")) {
    return email;
  }
  return user?.lineUserId ?? "LINE User";
};

const actions: ActionItem[] = [
  {
    id: "attendance",
    title: "รายงานเข้างาน",
    description: "ดูรายงานการเข้างานและสถิติ",
    icon: <BarChart3 className="h-5 w-5" />,
    href: "/attendance-report",
    category: "work",
    colorClass: "text-card-blue",
    bgClass: "bg-card-blue",
    hoverClass: "hover:bg-card-blue-hover",
  },
  {
    id: "leave",
    title: "ลางาน",
    description: "แจ้งวันลาและดูประวัติ",
    icon: <Calendar className="h-5 w-5" />,
    href: "/leave",
    category: "work",
    colorClass: "text-card-green",
    bgClass: "bg-card-green",
    hoverClass: "hover:bg-card-green-hover",
  },
  {
    id: "body-weight",
    title: "บันทึกน้ำหนัก",
    description: "ประวัติการชั่งและสัดส่วนร่างกาย",
    icon: <Scale className="h-5 w-5" />,
    href: "/body-weight",
    category: "health",
    colorClass: "text-card-green",
    bgClass: "bg-card-green",
    hoverClass: "hover:bg-card-green-hover",
  },
  {
    id: "tools",
    title: "เครื่องมือสุ่ม",
    description: "เครื่องมือสุ่มข้อมูลต่างๆ",
    icon: <Wrench className="h-5 w-5" />,
    href: "/thai-names-generator",
    category: "tools",
    colorClass: "text-card-purple",
    bgClass: "bg-card-purple",
    hoverClass: "hover:bg-card-purple-hover",
  },
  {
    id: "help",
    title: "คำสั่งทั้งหมด",
    description: "ดูคำสั่ง LINE Bot",
    icon: <FileText className="h-5 w-5" />,
    href: "/help",
    category: "tools",
    colorClass: "text-primary",
    bgClass: "bg-card-orange",
    hoverClass: "hover:bg-card-orange-hover",
  },
  {
    id: "dca",
    title: "Auto DCA",
    description: "ประวัติคำสั่งซื้อ Bitcoin DCA",
    icon: <Bitcoin className="h-5 w-5" />,
    href: "/dca-history",
    category: "finance",
    colorClass: "text-primary",
    bgClass: "bg-secondary",
    hoverClass: "hover:bg-secondary/80",
  },
  {
    id: "expenses",
    title: "รายรับรายจ่าย",
    description: "บันทึกและดูสรุปรายรับรายจ่ายประจำเดือน",
    icon: <Wallet className="h-5 w-5" />,
    href: "/expenses",
    category: "finance",
    colorClass: "text-card-red",
    bgClass: "bg-card-red",
    hoverClass: "hover:bg-card-red-hover",
  },
];

const adminAction: ActionItem = {
  id: "line-approval",
  title: "คำขอใช้งาน LINE",
  description: "อนุมัติหรือปฏิเสธคำขอของผู้ใช้",
  icon: <MessageSquare className="h-5 w-5" />,
  href: "/line-approval",
  category: "admin",
  colorClass: "text-destructive",
  bgClass: "bg-destructive/10",
  hoverClass: "hover:bg-destructive/20",
};

const categoryTitles: Record<string, string> = {
  finance: "การเงิน",
  work: "งาน",
  health: "สุขภาพ",
  tools: "เครื่องมือ",
  admin: "จัดการระบบ",
};

const categoryOrder = ["work", "finance", "health", "tools", "admin"];

export function DashboardPage() {
  const { data: session } = useSession();
  const isAdmin = session?.isAdmin ?? false;
  const { needsApproval } = useLineApproval();

  if (!session) return null;

  const allActions = isAdmin ? [...actions, adminAction] : actions;
  const activeCategories = categoryOrder.filter((cat) =>
    allActions.some((a) => a.category === cat),
  );

  return (
    <>
      <PendingApprovalModal open={needsApproval} />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <header className="mb-10">
          <div className="flex items-center gap-4">
            {session.user?.image && (
              <img
                src={session.user.image}
                alt=""
                width={48}
                height={48}
                decoding="async"
                className="ring-border h-12 w-12 shrink-0 rounded-full ring-2"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight">
                {session.user?.name}
              </h1>
              <p className="text-muted-foreground text-sm">
                {getDisplayIdentity(session.user)}
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-10">
          {activeCategories.map((categoryId, categoryIndex) => {
            const categoryActions = allActions.filter(
              (a) => a.category === categoryId,
            );
            if (categoryActions.length === 0) return null;

            return (
              <section
                key={categoryId}
                className={`animate-section-enter stagger-${Math.min(categoryIndex + 1, 4)}`}
              >
                <h2 className="mb-4 text-lg font-semibold">
                  {categoryTitles[categoryId]}
                </h2>

                <div
                  className={
                    categoryActions.length === 1
                      ? ""
                      : "grid gap-3 sm:grid-cols-2"
                  }
                >
                  {categoryActions.map((action) => (
                    <Link
                      key={action.id}
                      to={action.href}
                      className={`group bg-card relative flex items-center gap-4 rounded-xl border p-4 transition-[background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] ${action.hoverClass} hover:-translate-y-px hover:shadow-sm active:translate-y-0 active:shadow-none`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105 ${action.bgClass}`}
                      >
                        <div className={action.colorClass}>{action.icon}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-semibold">
                          {action.title}
                        </span>
                        <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
