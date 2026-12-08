import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleServiceDivision = async (id: string) => {
  const result = await fetchData(
    `service-divisions/${id}`,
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
