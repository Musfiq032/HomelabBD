import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllPrescriptions = async (query: string = "") => {
  const result = await fetchData(
    `prescriptions?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 0, tags: ["prescription"] },
      cache: 'no-store',
    },
    false
  );

  return result;
};
