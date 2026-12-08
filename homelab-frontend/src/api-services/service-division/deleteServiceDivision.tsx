import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteServiceDivision = async (id: string) => {
    const result = await fetchData(`service-divisions/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
