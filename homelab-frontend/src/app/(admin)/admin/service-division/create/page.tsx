import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import ServiceDivisionForm from "./serviceDivisionForm";

export default async function CreateServiceDivision() {
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Service Division
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ServiceDivisionForm />
        </div>
      </div>
    </div>
  );
}
