import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllReports = async (query: string = "") => {
  const result = await fetchData(
    `reports?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["report"] },
    },
    false
  );

  return result;
};
