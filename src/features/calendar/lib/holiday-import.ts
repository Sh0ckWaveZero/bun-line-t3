export interface HolidayImportRow {
  date: string;
  nameEnglish: string;
  nameThai: string;
  year: number;
  type?: string;
  description?: string;
}

interface ParsedHolidayFile {
  /** Every valid row in the file; the UI may show fewer, but must import all. */
  holidays: HolidayImportRow[];
  /** Rows dropped because a required field is missing or invalid. */
  skippedCount: number;
}

/** Parses a .json or .csv holiday file. Throws a Thai, user-facing message. */
export function parseHolidayFile(
  fileName: string,
  text: string,
): ParsedHolidayFile {
  let data: unknown;
  if (fileName.endsWith(".json")) {
    data = JSON.parse(text);
  } else if (fileName.endsWith(".csv")) {
    data = parseCsv(text);
  } else {
    throw new Error("รองรับเฉพาะไฟล์ .json และ .csv เท่านั้น");
  }

  if (!Array.isArray(data)) {
    throw new Error("รูปแบบข้อมูลไม่ถูกต้อง");
  }

  const holidays = data
    // CSV values are strings, but the database column is an integer.
    .map((item) => ({ ...item, year: Number(item?.year) }))
    .filter(
      (item) =>
        item.date &&
        item.nameEnglish &&
        item.nameThai &&
        Number.isInteger(item.year) &&
        item.year > 0,
    ) as HolidayImportRow[];

  if (holidays.length === 0) {
    throw new Error("ไม่พบข้อมูลวันหยุดที่ถูกต้องในไฟล์");
  }

  return { holidays, skippedCount: data.length - holidays.length };
}

function parseCsv(text: string): Record<string, string | undefined>[] {
  const [headerLine, ...lines] = text.split("\n").filter((line) => line.trim());
  if (!headerLine) {
    throw new Error("รูปแบบข้อมูลไม่ถูกต้อง");
  }
  const headers = splitCsvLine(headerLine);

  return lines.map((line) => {
    const values = splitCsvLine(line);
    return Object.fromEntries(headers.map((header, i) => [header, values[i]]));
  });
}

/** Splits on commas outside double quotes, then unwraps quoted values. */
function splitCsvLine(line: string): string[] {
  return line
    .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
    .map((value) => value.trim().replace(/^"|"$/g, "").replaceAll('""', '"'));
}
