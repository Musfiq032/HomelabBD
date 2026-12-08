import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleService = async (id: string) => {
  const result = await fetchData(
    `services/${id}`,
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
