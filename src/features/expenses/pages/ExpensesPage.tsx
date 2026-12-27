"use client";

import { MonthNavigationCard } from "@/features/expenses/components/MonthNavigationCard";
import {
  ExpenseOverviewSection,
  ExpenseTransactionsSection,
  ExpensesPageHeader,
} from "@/features/expenses/components/ExpensesPageSections";
import { ExpensesPageModalLayer } from "@/features/expenses/components/ExpensesPageModalLayer";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { TransactionTab } from "@/features/expenses/constants";
import { useExpenseCategories } from "@/features/expenses/hooks/useExpenseCategories";
import { useExpenseTransactions } from "@/features/expenses/hooks/useExpenseTransactions";
import { useMonthlyCharts } from "@/features/expenses/hooks/useMonthlyCharts";
import { useMonthNavigationWithSwipe } from "@/features/expenses/hooks/useMonthNavigationWithSwipe";
import { useCategoryModalFlow } from "@/features/expenses/hooks/useCategoryModalFlow";
import { useTransactionModal } from "@/features/expenses/hooks/useTransactionModal";
import { useExpensePageUI } from "@/features/expenses/hooks/useExpensePageUI";
import { useBudgets } from "@/features/expenses/hooks/useBudgets";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

export function ExpensesPage() {
  useEffect(() => {
    const recoverPointerLock = () => {
      const hasOpenModal =
        document.querySelector('[role="dialog"][data-state="open"]') !== null ||
        document.querySelector('[role="alertdialog"][data-state="open"]') !==
          null;

      if (!hasOpenModal && document.body.style.pointerEvents === "none") {
        document.body.style.pointerEvents = "";
      }
    };

    recoverPointerLock();
    // MutationObserver: recovery ทันทีเมื่อ body style เปลี่ยน (modal เปิด/ปิด)
    // แทนการ query DOM ทุก 500ms ตลอดเวลา
    const observer = new MutationObserver(recoverPointerLock);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });
    // backstop: กันเคส Radix ปิด modal ไม่ครบโดยไม่ mutate style (ลดจาก 500ms → 2s)
    const intervalId = window.setInterval(recoverPointerLock, 2000);

    return () => {
      observer.disconnect();
      window.clearInterval(intervalId);
      recoverPointerLock();
    };
  }, []);

  // Month navigation with swipe support
  const {
    currentMonth,
    prevMonth,
    nextMonth,
    monthNavRef,
    swipeTransform,
    isSwiping,
    contentOpacity,
    contentTransform,
  } = useMonthNavigationWithSwipe();

  const {
    transactions,
    summary,
    categorySummary,
    isLoading: txLoading,
    refetch: refetchTx,
    isSaving: txSaving,
    categories,
    hideAmountsWeb,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  } = useExpenseTransactions(currentMonth, true);

  const {
    isSaving: catSaving,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useExpenseCategories(false, () => void refetchTx());

  const {
    hideAmounts,
    showCharts,
    exporting,
    toggleHideAmounts,
    toggleCharts,
    handleExport,
  } = useExpensePageUI({
    transactions,
    summary,
    currentMonth,
    initialHideAmounts: hideAmountsWeb,
  });

  const { multiMonthSummaries } = useMonthlyCharts(currentMonth, showCharts);

  const { budgets, createBudget, updateBudget, deleteBudget } = useBudgets(
    currentMonth,
    true,
  );
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [activeTab, setActiveTab] = useState<TransactionTab>("all");

  const txModal = useTransactionModal({
    createTransaction,
    updateTransaction,
    deleteTransaction,
  });
  const catFlow = useCategoryModalFlow({
    createCategory,
    updateCategory,
    deleteCategory,
    onReturnToAddTransaction: txModal.openAdd,
  });

  return (
    <TooltipProvider>
      <div id="expenses-page" className="bg-background min-h-screen w-full">
        <div
          id="expenses-container"
          className="container mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6 sm:py-8 sm:pb-32"
        >
          <ExpensesPageHeader
            hideAmounts={hideAmounts}
            exporting={exporting}
            transactionCount={transactions.length}
            isLoading={txLoading}
            onToggleAmounts={toggleHideAmounts}
            onExport={handleExport}
            onOpenCategoryManager={() => catFlow.setShowManagerModal(true)}
            onRefresh={() => void refetchTx()}
          />

          <MonthNavigationCard
            currentMonth={currentMonth}
            onPreviousMonth={prevMonth}
            onNextMonth={nextMonth}
            swipeTransform={swipeTransform}
            isSwiping={isSwiping}
            ref={monthNavRef}
          />

          <div
            id="content-animator"
            className="min-h-[400px] transition-[opacity,transform] duration-300 ease-out"
            style={{
              opacity: contentOpacity,
              transform: `translateY(${contentTransform}px)`,
            }}
          >
            <ExpenseOverviewSection
              summary={summary}
              categorySummary={categorySummary}
              txLoading={txLoading}
              hideAmounts={hideAmounts}
              budgets={budgets}
              onManageBudgets={() => setShowBudgetModal(true)}
              showCharts={showCharts}
              onToggleCharts={toggleCharts}
              multiMonthSummaries={multiMonthSummaries}
            />
            <ExpenseTransactionsSection
              transactions={transactions}
              txLoading={txLoading}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              hideAmounts={hideAmounts}
              onEditTransaction={txModal.openEdit}
              onDeleteTransaction={txModal.handleDelete}
            />
          </div>
        </div>

        <Button
          id="fab-add-btn"
          onClick={txModal.openAdd}
          aria-label="เพิ่มรายการ"
          className="fixed right-4 bottom-6 z-40 h-14 w-14 rounded-full p-0 shadow-lg sm:right-8 sm:bottom-8"
        >
          <Plus size={24} />
        </Button>

        <ExpensesPageModalLayer
          categories={categories}
          txSaving={txSaving}
          catSaving={catSaving}
          txModal={txModal}
          catFlow={catFlow}
          budgets={budgets}
          showBudgetModal={showBudgetModal}
          onBudgetModalOpenChange={setShowBudgetModal}
          budgetActions={{ createBudget, updateBudget, deleteBudget }}
        />
      </div>
    </TooltipProvider>
  );
}
