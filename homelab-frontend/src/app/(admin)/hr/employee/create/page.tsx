import React from "react";
import { getAllDesignations } from "@/api-services/designation/getAllDesignations";
import { getAllDepartments } from "@/api-services/department/getAllDepartments";
import EmployeeForm from "./EmployeeForm";

export default async function CreateEmployee() {

  const [designations, departments] =
    await Promise.all([
      getAllDesignations("sort=name&status=active&fields=_id name"),
      getAllDepartments("sort=name&status=active&fields=_id name"),
    ]);

  return (
    <EmployeeForm departments={departments?.data} designations={designations?.data} />
  );
}
