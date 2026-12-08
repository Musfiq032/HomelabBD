import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllServiceGroups = async (query: string = "") => {
  const result = await fetchData(
    `service-groups?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["service-group"] },
    },
    false
  );

  return result;
};
