"use client";

/**
 * SubscriptionCard — card แสดง subscription พร้อม brand icon จริง
 */

import type { SubscriptionWithMembers } from "@/features/subscriptions/types";
import { ServiceIcon } from "./ServiceIcon";
import {
  SUBSCRIPTION_SERVICE_LABELS,
  PLAN_TYPE_LABELS,
  BILLING_CYCLE_LABELS,
} from "@/features/subscriptions/constants";
import { Pencil } from "lucide-react";

interface SubscriptionCardProps {
  subscription: SubscriptionWithMembers;
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export const SubscriptionCard = ({
  subscription,
  onSelect,
  onEdit,
}: SubscriptionCardProps) => {
  const {
    id,
    name,
    service,
    planType,
    billingCycle,
    totalPrice,
    currency,
    billingDay,
    members,
  } = subscription;

  return (
    <div className="group relative w-full overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      {/* edit button */}
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(id);
          }}
          className="absolute top-3 right-3 z-10 rounded-full p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          aria-label="แก้ไข"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onSelect?.(id)}
        className="w-full cursor-pointer p-5 text-left"
      >
        {/* header — brand icon + title */}
        <div className="flex items-center gap-3">
          <ServiceIcon
            service={service}
            size={48}
            variant="badge"
            aria-label={SUBSCRIPTION_SERVICE_LABELS[service]}
          />
          <div className={`min-w-0 flex-1 ${onEdit ? "pr-8" : ""}`}>
            <h3 className="truncate font-semibold text-gray-900 dark:text-white">
              {name}
            </h3>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              {PLAN_TYPE_LABELS[planType]}
            </p>
          </div>
        </div>

        {/* stats */}
        <dl
          className="mt-4 grid grid-cols-3 gap-3"
          aria-label="ข้อมูลสรุป"
        >
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-gray-500 dark:text-gray-400">ราคารวม</dt>
            <dd
              className="text-sm font-bold text-gray-900 dark:text-white"
              id={`subscription-price-${id}`}
            >
              {totalPrice.toLocaleString("th-TH")}
              <span className="ml-0.5 text-xs font-normal text-gray-500">
                {currency}
              </span>
            </dd>
          </div>

          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-gray-500 dark:text-gray-400">สมาชิก</dt>
            <dd
              className="text-sm font-bold text-gray-900 dark:text-white"
              id={`subscription-members-${id}`}
            >
              {members.length} คน
            </dd>
          </div>

          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-gray-500 dark:text-gray-400">ตัดเงิน</dt>
            <dd
              className="text-sm font-bold text-gray-900 dark:text-white"
              id={`subscription-billing-${id}`}
            >
              วันที่ {billingDay}
              <span className="ml-1 text-xs font-normal text-gray-500">
                {BILLING_CYCLE_LABELS[billingCycle]}
              </span>
            </dd>
          </div>
        </dl>

        {/* member avatars */}
        {members.length > 0 && (
          <div className="mt-4">
            <ul
              className="flex -space-x-2 list-none"
              aria-label={`สมาชิก ${members.length} คน`}
            >
              {members.slice(0, 5).map((m) => (
                <li
                  key={m.id}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-semibold text-white dark:border-gray-800"
                  title={m.name}
                  aria-label={m.name}
                >
                  {m.name.charAt(0).toUpperCase()}
                </li>
              ))}
              {members.length > 5 && (
                <li
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-600 dark:border-gray-800 dark:bg-gray-700 dark:text-gray-300"
                  aria-label={`และอีก ${members.length - 5} คน`}
                >
                  +{members.length - 5}
                </li>
              )}
            </ul>
          </div>
        )}
      </button>
    </div>
  );
};
