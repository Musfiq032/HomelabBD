import React from "react";
import HospitalForm from "./hospitalForm";

export default async function CreateHospital() {
  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Hospital
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <HospitalForm />
        </div>
      </div>
    </div>
  );
}
