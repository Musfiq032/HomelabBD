import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllServiceDivisions = async (query: string = "") => {
  const result = await fetchData(
    `service-divisions?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["service-division"] },
    },
    false
  );

  return result;
};
