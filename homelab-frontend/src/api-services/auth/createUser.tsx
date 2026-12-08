import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createUser = async (payload: any) => {
    const result = await fetchData("auth/create-user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
        body: JSON.stringify(payload),
    });

    return result;
};