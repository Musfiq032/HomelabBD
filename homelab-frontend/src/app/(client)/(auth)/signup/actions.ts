"use server";

import { fetchData } from "@/lib/fetchData";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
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

export async function sendOTP(prevState: any, formData: FormData) {
  const payload = {
    phone: (formData.get("phone") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/otp/send-otp-signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const result = await response.json();
      if (result?.success === false) {
        return {
          errorMessages: result?.errorMessages || [],
          message: "OTP sending failed. Please try again.",
        };
      }
      return {
        message: "OPT sending fail. Please try again.",
      };
    }

    return {
      message: "OTP send successful",
    };
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}

export async function verifyOTP(prevState: any, formData: FormData) {
  const payload = {
    phone: (formData.get("phone") ?? "") as string,
    otp: (formData.get("otp") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/otp/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const result = await response.json();
      if (result?.success === false) {
        return {
          errorMessages: result?.errorMessages || [],
          message: "OPT verification fail. Please try again.",
        };
      }
      return {
        message: "OPT verification fail. Please try again.",
      };
    }
    return {
      message: "OTP verified successful",
    };
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}

export async function loginUser(phone: string, password: string) {
  const payload = {
    phone: phone,
    password: password,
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

export async function signup(prevState: any, formData: FormData) {
  const payload: {
    otp: string;
    phone: string;
    password: string;
    name: string;
    gender: string;
    address?: string;
    DOB: string;
  } = {
    otp: (formData.get("otp") ?? "") as string,
    phone: (formData.get("phone") ?? "") as string,
    password: (formData.get("password") ?? "") as string,
    name: (formData.get("name") ?? "") as string,
    gender: (formData.get("gender") ?? "") as string,
    address: (formData.get("address") ?? "") as string,
    DOB: (formData.get("DOB") ?? "") as string,
  };

  //some fields are resered for future

  if (payload.address === "") {
    delete payload.address;
  }

  const nonEmptyPayload = removeEmptyFields(payload);

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nonEmptyPayload),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      if (result?.success === false) {
        return {
          errorMessages: result?.errorMessages || [],
          message: "Signup failed. Please try again.",
        };
      } else {
        return {
          message: "Signup failed. Please try again.",
        };
      }
    }

    // Auto login after successful signup
    const login = await loginUser(payload.phone, payload.password);

    if (login?.message === "Login successful") {
      return {
        user: login?.user,
        message: "Signup and login successful !",
      };
    } else {
      return {
        message: "Signup successful but login failed. Please login manually.",
      };
    }
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}
