import { fetchData } from "@/lib/fetchData";

export const getAllServices = async (query: string = "") => {
  const result = await fetchData(
    `services?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 60, tags: ["service"] },
    },
    false
  );

  return result;
};
