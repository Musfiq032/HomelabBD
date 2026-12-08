"use server";

import { fetchData } from "@/lib/fetchData";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { cookies } from "next/headers";

interface IUser extends JwtPayload {
  _id: string;
  name: string;
  role: string;
  department: any;
  phone: string;
  email: string;
  permission: string[];
  status: "active" | "deactive";
}

export async function loginUser(prevState: any, formData: FormData) {
  const payload = {
    phone: (formData.get("phone") ?? "") as string,
    password: (formData.get("password") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      return {
        message: "Incorrect username or password. Please try again.",
      };
    }

    const result = await response.json();
    const token = result?.data?.accessToken;

    // fetch user profile
    const user = await fetchData(
      `users/my-profile`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
      },
      false
    );

    if (token) {
      try {
        const user: IUser = jwtDecode(token);
        if (["patient", "provider"].includes(user?.role)) {
          // Set the token as a cookie
          (await cookies()).set({
            name: "accessToken",
            value: token,
            maxAge: 60 * 60 * 24 * 90, // 90 days
          });
        } else {
          (await cookies()).set({
            name: "accessToken",
            value: token,
          });
        }
      } catch (error) {}
    }

    return {
      user: user?.data,
      message: "Login successful",
    };
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}
