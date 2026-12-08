import React from "react";
import { getAllDistricts } from "@/api-services/bd/distsrict/getAllDistricts";
import { getAllThanas } from "@/api-services/bd/thana/getAllThanas";
import { getAllServices } from "@/api-services/service/getAllServices";
import { getAllOrders } from "@/api-services/order/getAllOrders";
import { getAllHospitals } from "@/api-services/hospital/getAllHospitals";
import OrderForm from "./orderForm";
import { getAllPackages } from "@/api-services/package/getAllPackages";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function OrderPage(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const patientSearch = searchParams["patientSearch"] ?? "";

  const user = await getUserServer();

  if (!['super_admin', 'admin', 'rent_collector', 'account_admin'].includes(user?.role)) {
    redirect('/')
  }


  const districtsPromise = getAllDistricts("fields=name");
  const thanasPromise = getAllThanas("fields=name");
  const hospitalPromise = getAllHospitals(
    "status=active&fields=name code"
  );
  const servicePromise = getAllServices(
    `status=active&limit=0&sort=name&fields=name price priceVariant servicePeriod`
  );
  const packagePromise = getAllPackages(
    `status=active&limit=0&sort=name&fields=name services hospital discountPercentage discountAmount subtotal`
  );

  // for search patient
  const orderPromise = getAllOrders(
    `sort=-createdAt&page=${1}&limit=10${patientSearch && `&search=${patientSearch}`
    }&fields=patient ORDERID`
  );

  const [
    districts,
    thanas,
    hospitals,
    services,
    packages,
    orders,
  ] = await Promise.all([
    districtsPromise,
    thanasPromise,
    hospitalPromise,
    servicePromise,
    packagePromise,
    orderPromise,
  ]);

  const patients = orders?.data?.map((order: any) => ({
    ...order.patient,
    ORDERID: order.ORDERID,
  }));

  return (
    <div className="card relative">
      <OrderForm
        districts={districts?.data ?? []}
        thanas={thanas?.data ?? []}
        hospitals={hospitals?.data ?? []}
        services={services?.data ?? []}
        packages={packages?.data ?? []}
        patients={patients ?? []}
      />
    </div>
  );
}
