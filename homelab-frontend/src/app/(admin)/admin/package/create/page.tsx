import React from "react";
import PackageCreateForm from "./packageCreateForm";
import { getAllHospitals } from "@/api-services/hospital/getAllHospitals";
import { getAllServices } from "@/api-services/service/getAllServices";
import { getAllServiceGroups } from "@/api-services/service-group/getAllServiceGroups";

export default async function CreatePackagePage() {
  const [
    { data: hospitals },
    { data: services },
    { data: serviceGroups },
  ] = await Promise.all([
    getAllHospitals("status=active&limit=0&sort=name&fields=name"),
    getAllServices("status=active&limit=0&sort=name&fields=name"),
    getAllServiceGroups("status=active&type=package&limit=0&sort=name&fields=name"),
  ]);

  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Package Create
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <PackageCreateForm hospitals={hospitals} services={services} serviceGroups={serviceGroups} />
        </div>
      </div>
    </div>
  );
}
