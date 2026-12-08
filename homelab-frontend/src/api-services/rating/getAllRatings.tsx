import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllRatings = async (query: string = "") => {
  const result = await fetchData(
    `ratings?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["rating"] },
    },
    false
  );

  return result;
};
