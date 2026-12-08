import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllDistricts = async (query: string = "") => {
  const result = await fetchData(
    `bd/districts?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['district'] }
    },
    false
  );

  return result;
};
