import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalHospitalBill = async (query: string = "") => {
  const result = await fetchData(
    `hospital-bills/get-total-hospital-bill?${query}`,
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
