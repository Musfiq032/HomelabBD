import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAvailableAssignedProvider = async (payload: string = "") => {
  const result = await fetchData(
    `assigned-providers/available-assigned-provider`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60 },
      body: JSON.stringify(payload),
    },
    false
  );

  return result;
};
