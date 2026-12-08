import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getOrderItemsServiceGroupWiseSummary = async (query: string = "") => {
    const result = await fetchData(
        `accounts/order-items-service-group-wise-summary?${query}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: (await cookies()).toString(),
            },
            next: { cache: 'no-store', tags: ['service-group-wise-summary'] }
        },
        false
    );

    return result;
};
