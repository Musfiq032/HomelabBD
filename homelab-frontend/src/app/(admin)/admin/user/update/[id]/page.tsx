import React from "react";
import { getSingleUser } from "@/api-services/user/getSingleUser";
import UserUpdateForm from "./userUpdateForm";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import { getAllServiceDepartments } from "@/api-services/service-department/getAllServiceDepartments";
import { getAllThanas } from "@/api-services/bd/thana/getAllThanas";

export default async function UpdateUser(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const userPromise = getSingleUser(params.id);
  const permissionsPromise = getAllPermissions('sort=name');
  const thanasRes = getAllThanas('sort=name');

  const [user, permissions, thanas] = await Promise.all([userPromise, permissionsPromise, thanasRes])

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update User
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <UserUpdateForm data={user?.data} permissionsData={permissions?.data} thanasData={thanas?.data} />
        </div>
      </div>
    </div>
  );
}
