"use server";

export async function sendOTPForgotPassword(
  prevState: any,
  formData: FormData
) {
  const payload = {
    phone: (formData.get("phone") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/otp/send-otp-forgot-password`,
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

export async function forgotPassword(prevState: any, formData: FormData) {
  const payload: {
    otp: string;
    phone: string;
    password: string;
  } = {
    otp: (formData.get("otp") ?? "") as string,
    phone: (formData.get("phone") ?? "") as string,
    password: (formData.get("password") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/forgot-password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      if (result?.success === false) {
        return {
          errorMessages: result?.errorMessages || [],
          message: "Reset password failed. Please try again.",
        };
      } else {
        return {
          message: "Reset password failed. Please try again.",
        };
      }
    }

    return {
      message: "Password reset successful !",
    };
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}
