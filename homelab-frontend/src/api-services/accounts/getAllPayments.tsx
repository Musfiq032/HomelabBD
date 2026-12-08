import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllPayments = async (query: string = "") => {
    const result = await fetchData(
        `payments?${query}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: (await cookies()).toString(),
            },
            next: { cache: 'no-store', tags: ['payment'] }
        },
        false
    );

    return result;
};
