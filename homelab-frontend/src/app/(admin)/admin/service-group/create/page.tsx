import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import ServiceGroupForm from "./serviceGroupForm";

export default async function CreateServiceGroup() {
  const user = await getUserServer();

  if (!(user!.role === "super_admin" || user!.role === "admin")) {
    redirect("/");
  }

  return (
    <div>
      <div className="card mx-auto max-w-4xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Service Group
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceGroupForm />
        </div>
      </div>
    </div>
  );
}
