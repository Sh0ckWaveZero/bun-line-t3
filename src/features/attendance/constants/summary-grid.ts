/**
 * โครงกริดของการ์ดสรุป 5 ใบ — แชร์ให้ skeleton ใช้โครงเดียวกันเพื่อไม่ให้ขนาดเปลี่ยนตอนข้อมูลมา
 * มือถือ 2 คอลัมน์ (ใบสุดท้ายกว้างเต็มแถว) · sm แถวละ 3 แล้ว 2 · lg เรียงเท่ากัน 5 ใบ
 */
export const SUMMARY_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-6 lg:grid-cols-5";

export const SUMMARY_CARD_SPANS = [
  "sm:col-span-2 lg:col-span-1",
  "sm:col-span-2 lg:col-span-1",
  "sm:col-span-2 lg:col-span-1",
  "sm:col-span-3 lg:col-span-1",
  "col-span-2 sm:col-span-3 lg:col-span-1",
] as const;
