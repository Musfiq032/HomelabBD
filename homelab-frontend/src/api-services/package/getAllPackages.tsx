import { fetchData } from "@/lib/fetchData";

export const getAllPackages = async (query: string = "") => {
  const result = await fetchData(
    `packages?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 60, tags: ["package"] },
    },
    false
  );

  return result;
};
