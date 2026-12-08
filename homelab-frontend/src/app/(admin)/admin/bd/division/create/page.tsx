import React from "react";
import DivisionForm from "./divisionForm";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function CreateDivision() {
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  return (
    <div>
      <div className="card mx-auto">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Division
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <DivisionForm />
        </div>
      </div>
    </div>
  );
}
