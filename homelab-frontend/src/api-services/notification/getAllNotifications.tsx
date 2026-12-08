import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllNotifications = async (query: string = "") => {
  const result = await fetchData(
    `notifications?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ['notification'] }
    },
    false
  );

  return result;
};
