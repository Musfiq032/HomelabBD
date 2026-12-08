import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getMonthlySalaryReportSummary = async (query: string) => {
  const result = await fetchData(
    `salaries/get-monthly-report-summary?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['salary'] }
    },
    false
  );

  return result;
};
