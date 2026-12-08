import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllDesignations = async (query: string = "") => {
  const result = await fetchData(
    `designations?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["designation"] },
    },
    false
  );

  return result;
};
