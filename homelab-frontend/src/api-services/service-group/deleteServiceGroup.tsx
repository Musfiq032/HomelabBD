import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteServiceGroup = async (id: string) => {
    const result = await fetchData(`service-groups/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
