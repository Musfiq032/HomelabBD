import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllDivisions } from "@/api-services/bd/division/getAllDivisions";
import { getSingleThana } from "@/api-services/bd/thana/getSingleThana";
import { getAllDistricts } from "@/api-services/bd/distsrict/getAllDistricts";
import ThanaUpdateForm from "./thanaUpdateForm";

export default async function UpdateThana(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  const { data } = await getSingleThana(params.id);
  const { data: districts } = await getAllDistricts();

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update Thana
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ThanaUpdateForm data={data} districts={districts} />
        </div>
      </div>
    </div>
  );
}
