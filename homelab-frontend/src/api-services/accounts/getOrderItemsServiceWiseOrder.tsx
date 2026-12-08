import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getOrderItemsServiceWiseOrder = async (query: string = "") => {
    const result = await fetchData(
        `accounts/order-items-service-wise-order?${query}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: (await cookies()).toString(),
            },
            next: { cache: 'no-store', tags: ['service-wise-order'] }
        },
        false
    );

    return result;
};
