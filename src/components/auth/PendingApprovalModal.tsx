/**
 * PendingApprovalModal Component
 * Modal ที่ block การใช้งานเมื่อ LINE user ยังไม่ได้รับอนุมัติ
 *
 * Usage:
 * ```tsx
 * import { PendingApprovalModal } from "@/components/auth/PendingApprovalModal";
 *
 * function Dashboard() {
 *   const { needsApproval } = useLineApproval();
 *
 *   return (
 *     <>
 *       <PendingApprovalModal open={needsApproval} />
 *       <DashboardContent />
 *     </>
 *   );
 * }
 * ```
 */
import { Clock } from "lucide-react";
import { useModalDialog } from "@/hooks/use-modal-dialog";

interface PendingApprovalModalProps {
  open: boolean;
  onClose?: () => void;
}

export function PendingApprovalModal({
  open,
  onClose: _onClose,
}: PendingApprovalModalProps) {
  // showModal ให้ focus trap + inert พื้นหลังจาก browser เอง; blockEscape เพราะ
  // นี่คือ modal บังคับ — ต้องรออนุมัติ ปิดเองไม่ได้ (แทนปุ่ม backdrop จอลอยเดิม
  // ที่พื้นหลังยัง focus ได้)
  const dialogRef = useModalDialog({
    isOpen: open,
    onClose: () => {},
    blockEscape: true,
  });

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      id="pending-approval-modal"
      className="fixed inset-0 z-50 m-0 flex max-h-none max-w-none items-center justify-center border-0 bg-transparent p-4 text-inherit shadow-none backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      aria-labelledby="approval-modal-title"
      aria-describedby="approval-modal-description"
    >
      {/* Modal Content */}
      <div
        id="approval-modal-content"
        className="bg-card animate-in fade-in zoom-in relative w-full max-w-md rounded-xl border p-8 text-center shadow-2xl duration-200"
      >
        {/* Icon */}
        <div
          id="approval-modal-icon"
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          aria-hidden="true"
        >
          <Clock className="h-10 w-10" />
        </div>

        {/* Heading */}
        <h2
          id="approval-modal-title"
          className="text-foreground mb-3 text-2xl font-bold"
        >
          รอการอนุมัติ
        </h2>

        {/* Message */}
        <p
          id="approval-modal-description"
          className="text-muted-foreground mb-6 text-sm leading-relaxed"
        >
          บัญชี LINE ของคุณยังไม่ได้รับการอนุมัติ
          ผู้ดูแลระบบต้องอนุมัติก่อนจึงจะใช้งานได้
        </p>

        {/* Actions */}
        <div id="approval-modal-actions" className="flex flex-col gap-3">
          <a
            id="approval-modal-home-button"
            href="/"
            className="bg-primary text-primary-foreground inline-flex w-full items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
          >
            กลับหน้าหลัก
          </a>
          <a
            id="approval-modal-logout-button"
            href="/logout"
            className="text-muted-foreground hover:bg-accent hover:text-accent-foreground inline-flex w-full items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors"
          >
            ออกจากระบบ
          </a>
        </div>
      </div>
    </dialog>
  );
}
