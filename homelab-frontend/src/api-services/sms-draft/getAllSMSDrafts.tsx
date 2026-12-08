import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllSMSDrafts = async (query: string = "") => {
  const result = await fetchData(
    `sms-drafts?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["sms-draft"] },
    },
    false
  );

  return result;
};
