import { describe, expect, it } from "bun:test";
import { parseHolidayFile } from "@/features/calendar/lib/holiday-import";

const rows = Array.from({ length: 18 }, (_, i) => ({
  date: `2027-01-${String(i + 1).padStart(2, "0")}`,
  nameEnglish: `Holiday ${i + 1}`,
  nameThai: `วันหยุด ${i + 1}`,
  year: 2027,
}));

describe("parseHolidayFile", () => {
  it("keeps every row of a file with more than 10 holidays", () => {
    const result = parseHolidayFile("h.json", JSON.stringify(rows));
    expect(result.holidays).toEqual(rows);
    expect(result.skippedCount).toBe(0);
  });

  it("parses CSV with a numeric year, quoted commas and CRLF", () => {
    const csv = [
      "date,nameEnglish,nameThai,year,type,description",
      '2027-12-06,"King\'s Birthday, National Day and Father\'s Day","วันพ่อแห่งชาติ",2027,royal,""',
    ].join("\r\n");
    expect(parseHolidayFile("h.csv", csv).holidays).toEqual([
      {
        date: "2027-12-06",
        nameEnglish: "King's Birthday, National Day and Father's Day",
        nameThai: "วันพ่อแห่งชาติ",
        year: 2027,
        type: "royal",
        description: "",
      },
    ]);
  });

  it("reports how many invalid rows were skipped", () => {
    const text = JSON.stringify([rows[0], { ...rows[1], year: "abc" }, {}]);
    const result = parseHolidayFile("h.json", text);
    expect(result.holidays).toHaveLength(1);
    expect(result.skippedCount).toBe(2);
  });

  it("rejects unsupported and empty files", () => {
    expect(() => parseHolidayFile("h.txt", "")).toThrow("รองรับเฉพาะไฟล์");
    expect(() => parseHolidayFile("h.json", "[]")).toThrow("ไม่พบข้อมูล");
  });
});
