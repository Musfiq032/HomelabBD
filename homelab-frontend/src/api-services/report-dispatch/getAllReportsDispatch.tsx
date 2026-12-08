import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllReportsDispatch = async (query: string = "") => {
  const result = await fetchData(
    `report-dispatches?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["report-dispatch"] },
    },
    false
  );

  return result;
};
