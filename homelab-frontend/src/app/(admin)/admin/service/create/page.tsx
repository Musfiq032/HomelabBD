import React from "react";
import ServiceForm from "./serviceForm";
import { getAllServiceDivisions } from "@/api-services/service-division/getAllServiceDivisions";
import { getAllServiceGroups } from "@/api-services/service-group/getAllServiceGroups";
import { getAllHospitals } from "@/api-services/hospital/getAllHospitals";

export default async function CreateService() {
  const serviceDivisionsPromise = getAllServiceDivisions(
    "sort=-createdAt&status=active&fields=_id name"
  );
  const serviceGroupsPromise = getAllServiceGroups(
    "sort=name&status=active&type=service&fields=_id name"
  );
  const hospitalsPromise = getAllHospitals(
    "sort=-createdAt&status=active&fields=_id name code"
  );

  const [serviceDivisions, serviceGroups, hospitals] =
    await Promise.all([
      serviceDivisionsPromise,
      serviceGroupsPromise,
      hospitalsPromise
    ]);

  return (
    <div>
      <div className="card max-w-7xl mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Diagnostic Service
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceForm
            serviceDivisions={serviceDivisions?.data}
            serviceGroups={serviceGroups?.data}
            hospitals={hospitals?.data}
          />
        </div>
      </div>
    </div>
  );
}
