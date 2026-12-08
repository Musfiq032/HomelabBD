import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleCoupon } from "@/api-services/coupon/getSingleCoupon";
import CouponUpdateForm from "./CouponUpdateForm";

export default async function CouponUpdate(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();


  if (!(["super_admin", "admin"].includes(user!.role))) {
    redirect("/");
  }

  const coupon = await getSingleCoupon(params.id);

  return (
    <div>
      <div className="card mx-auto max-w-3xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update Coupon
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <CouponUpdateForm
            data={coupon?.data}
          />
        </div>
      </div>
    </div>
  );
}
