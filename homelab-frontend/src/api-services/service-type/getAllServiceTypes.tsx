import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllServiceTypes = async (query: string = "") => {
  const result = await fetchData(
    `service-types?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["service-type"] },
    },
    false
  );

  return result;
};
