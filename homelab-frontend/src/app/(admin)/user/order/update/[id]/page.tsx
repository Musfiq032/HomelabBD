import React from "react";
import { getAllDistricts } from "@/api-services/bd/distsrict/getAllDistricts";
import { getAllThanas } from "@/api-services/bd/thana/getAllThanas";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import OrderUpdateForm from "./orderUpdateForm";
import { getSingleOrder } from "@/api-services/order/getSingleOrder";

export default async function BillUpdate(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;

  const user = await getUserServer();

  if (!["super_admin", "admin", "account_admin", "rent_collector"].includes(user!.role)) {
    redirect("/");
  }

  const [thanas, districts, order] = await Promise.all([
    getAllThanas(),
    getAllDistricts(),
    getSingleOrder(params?.id)
  ]);

  return (
    <div className="card relative">
      <OrderUpdateForm
        districts={districts.data}
        thanas={thanas.data}
        data={order?.data}
      />
    </div>
  );
}
