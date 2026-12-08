import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleServiceGroup } from "@/api-services/service-group/getSingleServiceGroup";
import ServiceGroupUpdateForm from "./serviceGroupUpdateForm";

export default async function UpdateServiceGroup(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!(user!.role === "super_admin" || user!.role === "admin")) {
    redirect("/");
  }

  const serviceGroup = await getSingleServiceGroup(params.id);

  return (
    <div>
      <div className="card max-w-4xl mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update service Group
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceGroupUpdateForm
            data={serviceGroup?.data}
          />
        </div>
      </div>
    </div>
  );
}
