import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { DayEventType } from "@/features/calendar/lib/day-event-form";

/**
 * tabs-sliding (transitions.dev) ของ DayEventModal — JS เขียนตำแหน่ง pill และความสูง
 * ของ panel แบบ inline, CSS เป็นคน tween
 */
export function useDayEventTabsMotion() {
  const tabsBarRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const panelsRef = useRef<HTMLDivElement | null>(null);

  // tabs-sliding (transitions.dev) — JS เขียนตำแหน่งแท็บ active ลง pill inline, CSS เป็นคน tween
  const movePillTo = useCallback((tab: HTMLElement, animate: boolean) => {
    const pill = pillRef.current;
    if (!pill) return;
    if (!animate) {
      // snap ก่อนเฟรมแรก/หลัง resize — ระงับ transition ชั่วคราวกัน pill เลื่อนโผล่
      const prevTransition = pill.style.transition;
      pill.style.transition = "none";
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.width = `${tab.offsetWidth}px`;
      void pill.offsetWidth;
      pill.style.transition = prevTransition;
    } else {
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.width = `${tab.offsetWidth}px`;
    }
  }, []);

  const movePillToSelected = useCallback(
    (animate: boolean) => {
      const selected = tabsBarRef.current?.querySelector<HTMLButtonElement>(
        '.t-tab[aria-selected="true"]',
      );
      if (selected) movePillTo(selected, animate);
    },
    [movePillTo],
  );

  // วัดความสูงของแท็บที่ต้องการแล้วเขียน height ให้ container — CSS tween กันการ์ดเด้งขึ้นลง
  const snapPanelHeight = useCallback((type?: DayEventType) => {
    const container = panelsRef.current;
    if (!container) return;
    const panel = container.querySelector<HTMLElement>(
      type
        ? `.t-tabs-panel[data-type="${type}"]`
        : '.t-tabs-panel[data-active="true"]',
    );
    if (panel) {
      container.style.height = `${panel.offsetHeight}px`;
    }
  }, []);

  // ครั้งแรก snap ทันทีก่อน paint — การสลับแท็บเลื่อนแบบ animate ที่ click handler เลย
  useLayoutEffect(() => {
    movePillToSelected(false);
    snapPanelHeight();
  }, [movePillToSelected, snapPanelHeight]);

  // handler ล่าสุดผ่าน ref — ผูก resize listener ครั้งเดียว ไม่ re-subscribe
  const resizeSyncRef = useRef<() => void>(() => {});
  useEffect(() => {
    resizeSyncRef.current = () => {
      movePillToSelected(false);
      snapPanelHeight();
    };
  });

  useEffect(() => {
    const handleResize = () => resizeSyncRef.current();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return { tabsBarRef, pillRef, panelsRef, movePillTo, snapPanelHeight };
}
