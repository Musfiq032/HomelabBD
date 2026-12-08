import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getOrderItemsServiceDivisionWiseSummary = async (query: string = "") => {
    const result = await fetchData(
        `accounts/order-items-service-division-wise-summary?${query}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: (await cookies()).toString(),
            },
            next: { cache: 'no-store', tags: ['service-division-wise-summary'] }
        },
        false
    );

    return result;
};
