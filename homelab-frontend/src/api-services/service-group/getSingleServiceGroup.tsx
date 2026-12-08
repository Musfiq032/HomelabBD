import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleServiceGroup = async (id: string) => {
  const result = await fetchData(
    `service-groups/${id}`,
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
