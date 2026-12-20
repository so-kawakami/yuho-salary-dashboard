/**
 * 報酬1億円以上の役員（有報の「役員ごとの連結報酬等」の個別開示）
 * データは scripts/fetch-officer-pay.ts → scripts/export-json.ts で作る officers.json。
 */
import officersJson from "@/data/generated/officers.json";

export type OfficerYear = {
  fiscalYear: string;
  title: string | null;
  totalYen: number;
  employeeAvgSalary: number | null;
};

export type Officer = {
  id: string;
  name: string;
  companyCode: string;
  companyName: string;
  industry: string;
  history: OfficerYear[];
};

const ALL = officersJson as unknown as Officer[];

export const latestOf = (o: Officer): OfficerYear => o.history[o.history.length - 1];

/** 直近の報酬が多い順。同額は氏名順 */
export function getAllOfficers(): Officer[] {
  return [...ALL].sort(
    (a, b) => latestOf(b).totalYen - latestOf(a).totalYen || a.name.localeCompare(b.name, "ja")
  );
}

/** 最新の決算期の開示だけを数える（過去年だけの人は順位に入れない） */
export function getLatestFiscalYear(): string | null {
  let max: string | null = null;
  for (const o of ALL) {
    const fy = latestOf(o).fiscalYear;
    if (!max || fy > max) max = fy;
  }
  return max;
}

export function getOfficer(id: string): Officer | null {
  return ALL.find((o) => o.id === id) ?? null;
}

export function getOfficersByCompany(code: string): Officer[] {
  return getAllOfficers().filter((o) => o.companyCode === code);
}

export const fyLabel = (fy: string) => `${fy.split("-")[0]}年${Number(fy.split("-")[1])}月期`;
