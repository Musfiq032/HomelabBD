import React from "react";
import { getAllDesignations } from "@/api-services/designation/getAllDesignations";
import { getAllDepartments } from "@/api-services/department/getAllDepartments";
import { getSingleEmployee } from "@/api-services/employee/getSingleEmployee";
import EmployeeForm from "./EmployeeForm";

export default async function UpdateEmployee(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;

  const [singleEmployee, designations, departments] =
    await Promise.all([
      getSingleEmployee(params?.id),
      getAllDesignations("sort=name&status=active&fields=_id name"),
      getAllDepartments("sort=name&status=active&fields=_id name"),
    ]);

  return (
    <EmployeeForm data={singleEmployee?.data} departments={departments?.data} designations={designations?.data} />
  );
}
