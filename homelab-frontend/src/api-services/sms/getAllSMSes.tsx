import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllSMSes = async (query: string = "") => {
  const result = await fetchData(
    `smses?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["sms"] },
    },
    false
  );

  return result;
};
