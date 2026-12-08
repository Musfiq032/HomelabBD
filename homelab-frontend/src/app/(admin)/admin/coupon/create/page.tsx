import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import CouponForm from "./CouponForm";

export default async function CreateCoupon() {
  const user = await getUserServer();


  if (!(["super_admin", "admin"].includes(user!.role))) {
    redirect("/");
  }

  return (
    <div>
      <div className="card mx-auto max-w-3xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Coupon
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <CouponForm />
        </div>
      </div>
    </div>
  );
}
