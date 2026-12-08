"use server";

export async function checkOrder(prevState: any, formData: FormData) {
  const payload = {
    contactNo: (formData.get("contactNo") ?? "") as string,
    ORDERID: (formData.get("ORDERID") ?? "") as string,
  };

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/orders/my-reports`,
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
        message: "Incorrect invoice number or phone. Please try again.",
      };
    }

    const result = await response.json();

    return {
      result: result?.data,
      message: "Report successful",
    };
  } catch (error) {
    return {
      message: "Something went wrong. Please try again later.",
    };
  }
}
