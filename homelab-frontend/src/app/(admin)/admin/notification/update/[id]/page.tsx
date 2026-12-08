import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getSingleNotification } from "@/api-services/notification/getSingleNotification";
import NotificationUpdateForm from "./notificationUpdateForm";

export default async function UpdateNotification(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;
  const user = await getUserServer();

  if (!(user!.role === "super_admin")) {
    redirect("/");
  }

  const { data } = await getSingleNotification(params.id);

  return (
    <div className="card max-w-4xl mx-auto">
      <div className="border-b border-gray-200 2xl:p-4 p-3">
        <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
          Update notification
        </h2>
      </div>
      <div className="2xl:px-4 px-3 2xl:py-5 py-4">
        <NotificationUpdateForm data={data} />
      </div>
    </div>
  );
}
