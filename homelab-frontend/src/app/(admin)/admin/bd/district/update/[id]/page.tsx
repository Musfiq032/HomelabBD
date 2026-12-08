import React from "react";
import DistrictUpdateForm from "./districtUpdateForm";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleDistrict } from "@/api-services/bd/distsrict/getSingleDistrict";
import { getAllDivisions } from "@/api-services/bd/division/getAllDivisions";

export default async function UpdateDistrict(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  const { data } = await getSingleDistrict(params.id);
  const { data: divisions } = await getAllDivisions();

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update District
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <DistrictUpdateForm data={data} divisions={divisions} />
        </div>
      </div>
    </div>
  );
}
