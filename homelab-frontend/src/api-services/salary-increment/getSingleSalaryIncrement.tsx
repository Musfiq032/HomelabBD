import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleSalaryIncrement = async (id: string) => {
  const result = await fetchData(
    `salary-increments/${id}`,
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
