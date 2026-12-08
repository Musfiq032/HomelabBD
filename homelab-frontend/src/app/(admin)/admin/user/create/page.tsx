import React from "react";
import UserForm from "./userForm";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import { getAllThanas } from "@/api-services/bd/thana/getAllThanas";

export default async function CreateUser() {
const [permissionsRes, thanasRes] = await Promise.all([
  getAllPermissions('sort=name'),
  getAllThanas('sort=name'),
]);

  return (
    <div className="card mx-auto">
      <div className="border-b border-gray-200 2xl:p-4 p-3">
        <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
          Create User
        </h2>
      </div>
      <div className="2xl:px-4 px-3 2xl:py-5 py-4">
        <UserForm
          permissions={permissionsRes?.data}
          thanas={thanasRes?.data}
        />
      </div>
    </div>
  );
}
