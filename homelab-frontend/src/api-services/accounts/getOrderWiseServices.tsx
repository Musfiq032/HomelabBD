import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getOrderWiseServices = async (query: string = "") => {
    const result = await fetchData(
        `accounts/order-wise-services?${query}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: (await cookies()).toString(),
            },
            next: { cache: 'no-store', tags: ['registration-wise-services'] }
        },
        false
    );

    return result;
};
