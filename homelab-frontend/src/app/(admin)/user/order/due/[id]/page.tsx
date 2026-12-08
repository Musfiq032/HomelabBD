import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleOrder } from "@/api-services/order/getSingleOrder";
import DueCollectionForm from "./dueCollectionForm";

export default async function UpdateServiceDivision(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!['super_admin', 'admin', 'rent_collector', 'account_admin'].includes(user?.role)) {
    redirect('/')
  }


  const { data } = await getSingleOrder(params.id);

  return (
    <DueCollectionForm data={data} />
  );
}
