import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllBonusLists = async (query: string = "") => {
  const result = await fetchData(
    `bonus-lists?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["bonus-list"] },
    },
    false
  );

  return result;
};
