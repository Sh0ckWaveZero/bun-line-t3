"use client";

/**
 * หน้า Pending Approval
 * แสดงเมื่อผู้ใช้ Login ด้วย LINE แต่ยังไม่ได้รับการอนุมัติ
 * ให้ทราบว่าต้องรอการอนุมัติจาก admin
 */
import { useSession } from "@/lib/auth/client";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PendingApprovalPage() {
  const { data: session, status } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (status === "unauthenticated") {
      void navigate({ to: "/" });
    }
  }, [status, navigate]);

  if (status === "loading") {
    return (
      <div
        id="pending-approval-loading"
        className="flex min-h-screen items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <main
      id="pending-approval-page"
      className="bg-background flex min-h-screen items-center justify-center p-4"
    >
      <div
        id="pending-approval-card"
        className="border-border bg-card w-full max-w-md rounded-xl border p-8 text-center"
      >
        {/* Icon */}
        <div
          id="pending-approval-icon"
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          aria-hidden="true"
        >
          <Clock className="h-10 w-10" />
        </div>

        {/* Heading */}
        <h1
          id="pending-approval-title"
          className="text-foreground mb-3 text-2xl font-bold"
        >
          รอการอนุมัติ
        </h1>

        {/* Message */}
        <p
          id="pending-approval-description"
          className="text-muted-foreground mb-6 text-sm leading-relaxed"
        >
          บัญชี LINE ของคุณยังไม่ได้รับการอนุมัติ
          ผู้ดูแลระบบต้องอนุมัติก่อนจึงจะใช้งานได้
        </p>

        {/* Actions */}
        <div id="pending-approval-actions" className="flex flex-col gap-3">
          <Button
            id="pending-approval-home-button"
            onClick={() => void navigate({ to: "/dashboard" })}
            variant="outline"
            className="w-full"
          >
            กลับหน้าหลัก
          </Button>
          <Button
            id="pending-approval-logout-button"
            onClick={() => void navigate({ to: "/logout" })}
            variant="ghost"
            className="w-full"
          >
            ออกจากระบบ
          </Button>
        </div>
      </div>
    </main>
  );
}
