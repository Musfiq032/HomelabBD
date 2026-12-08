import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getMyAssignedProviders = async (query: string = "") => {
  const result = await fetchData(
    `assigned-providers/get-my-assigned-providers?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["assigned-provider"] },
    },
    false
  );

  return result;
};
