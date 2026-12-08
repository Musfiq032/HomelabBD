import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleAssignedProvider = async (id: string) => {
  const result = await fetchData(
    `assigned-providers/${id}`,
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
