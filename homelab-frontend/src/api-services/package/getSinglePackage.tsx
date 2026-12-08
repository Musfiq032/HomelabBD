import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSinglePackage = async (id: string) => {
  const result = await fetchData(
    `packages/${id}`,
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
