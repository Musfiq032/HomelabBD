import { fetchData } from "@/lib/fetchData";

export const getAllHospitals = async (query: string = "") => {
  const result = await fetchData(
    `hospitals?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // next: { revalidate: 0, tags: ["hospital"] },
      cache: 'no-store',
    },
    false
  );

  return result;
};
