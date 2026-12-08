import React from "react";
import { getSingleHospital } from "@/api-services/hospital/getSingleHospital";
import HospitalUpdateForm from "./hospitalUpdateForm";

export default async function UpdateHospital(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;

  const singleHospital = await getSingleHospital(params.id)

  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update hospital
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <HospitalUpdateForm data={singleHospital?.data} />
        </div>
      </div>
    </div>
  );
}
