import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getBonusReport = async (query: string) => {
  const result = await fetchData(
    `bonuses/get-report?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['bonus'] }
    },
    false
  );

  return result;
};
