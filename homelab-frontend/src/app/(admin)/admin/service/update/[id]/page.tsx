import React from "react";
import { getAllServiceDivisions } from "@/api-services/service-division/getAllServiceDivisions";
import { getSingleService } from "@/api-services/service/getSingleService";
import { getAllServiceGroups } from "@/api-services/service-group/getAllServiceGroups";
import ServiceUpdateForm from "./serviceUpdateForm";
import { getAllHospitals } from "@/api-services/hospital/getAllHospitals";

export default async function UpdateService(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const singleServicePromise = getSingleService(params.id);
  const serviceDivisionsPromise = getAllServiceDivisions(
    "sort=-createdAt&status=active&fields=_id name"
  );
  const serviceGroupsPromise = getAllServiceGroups(
    "sort=name&status=active&type=service&fields=_id name"
  );
  const hospitalsPromise = getAllHospitals(
    "sort=-createdAt&status=active&fields=_id name code"
  );

  const [
    singleService,
    serviceDivisions,
    serviceGroups,
    hospitals
  ] = await Promise.all([
    singleServicePromise,
    serviceDivisionsPromise,
    serviceGroupsPromise,
    hospitalsPromise
  ]);

  return (
    <div>
      <div className="card max-w-7xl mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update service
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceUpdateForm
            data={singleService.data}
            serviceDivisions={serviceDivisions.data}
            serviceGroups={serviceGroups.data}
            hospitals={hospitals?.data}
          />
        </div>
      </div>
    </div>
  );
}
