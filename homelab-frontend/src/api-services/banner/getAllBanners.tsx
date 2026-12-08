import { fetchData } from "@/lib/fetchData";

export const getAllBanners = async (query: string = "") => {
  const result = await fetchData(
    `banners?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // next: { revalidate: 0, tags: ["banner"] },
      cache: 'no-store',
    },
    false
  );

  return result;
};
