import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteCommissionReceived = async (id: string) => {
    const result = await fetchData(`commissions-received/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
