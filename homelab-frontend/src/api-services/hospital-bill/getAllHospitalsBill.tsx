import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllHospitalsBill = async (query: string = "") => {
  const result = await fetchData(
    `hospital-bills?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["hospital-bill"] },
    },
    false
  );

  return result;
};
