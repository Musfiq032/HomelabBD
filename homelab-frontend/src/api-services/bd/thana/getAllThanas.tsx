import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllThanas = async (query: string = "") => {
  const result = await fetchData(
    `bd/thanas?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['thana'] }
    },
    false
  );

  return result;
};
