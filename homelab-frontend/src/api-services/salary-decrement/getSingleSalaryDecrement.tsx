import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleSalaryDecrement = async (id: string) => {
  const result = await fetchData(
    `salary-decrements/${id}`,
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
