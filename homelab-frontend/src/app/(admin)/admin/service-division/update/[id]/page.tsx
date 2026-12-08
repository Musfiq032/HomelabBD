import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleServiceDivision } from "@/api-services/service-division/getSingleServiceDivision";
import ServiceDivisionUpdateForm from "./serviceDivisionUpdateForm";

export default async function UpdateServiceDivision(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  const { data } = await getSingleServiceDivision(params.id);

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update service division
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceDivisionUpdateForm data={data} />
        </div>
      </div>
    </div>
  );
}
