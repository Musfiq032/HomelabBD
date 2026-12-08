import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllDivisions = async (query: string = "") => {
  const result = await fetchData(
    `bd/divisions?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['division'] }
    },
    false
  );

  return result;
};
