import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleSMSDraft = async (id: string) => {
  const result = await fetchData(
    `sms-drafts/${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
    },
    false
  );

  return result;
};
