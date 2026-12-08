import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleBonusList = async (id: string) => {
  const result = await fetchData(
    `bonus-lists/${id}`,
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
