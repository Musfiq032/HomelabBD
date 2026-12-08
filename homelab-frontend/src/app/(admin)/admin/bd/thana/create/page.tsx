import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllDivisions } from "@/api-services/bd/division/getAllDivisions";
import { getAllDistricts } from "@/api-services/bd/distsrict/getAllDistricts";
import ThanaForm from "./thanaForm";

export default async function CreateThana() {
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  const { data: district } = await getAllDistricts()

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Thana
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ThanaForm data={district} />
        </div>
      </div>
    </div>
  );
}
