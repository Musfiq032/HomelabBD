import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteBanner = async (id: string) => {
    const result = await fetchData(`banners/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
