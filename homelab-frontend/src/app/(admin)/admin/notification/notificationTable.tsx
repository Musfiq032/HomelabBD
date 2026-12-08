"use client";

import { deleteNotification } from "@/api-services/notification/deleteNotification";
import Table from "@/components/ui/table/Table";
import { getUser } from "@/lib/getUser";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function NotificationTable({
  notifications,
  totalPages,
  limit,
}: {
  notifications: any[];
  totalPages: number;
  limit: number;
}) {
  const [role, updateRole] = useState("");
  const router = useRouter();
  const user = getUser();

  useEffect(() => {
    // Check if running on the client side
    if (typeof window !== "undefined") {
      if (user) {
        updateRole(user.role);
      }
    }
  }, [user]);

  const columns = [
    { key: "message", label: "Message" },
    {
      key: "link", label: "Link", render: (row: any) => {
        return (<Link href={row?.link || '#'} className="text-blue-600 hover:underline hover:text-blue-700">{row?.link}</Link>)
      }
    },
    { key: "accessType", label: "Access user" },
    {
      key: "createdAt",
      label: "Create",
      render: (row: any) => {
        return (
          <span className="whitespace-nowrap">
            {format(new Date(row?.createdAt), "dd/MMM/yyyy p")}
          </span>
        );
      },
    },
    {
      key: "readStatus",
      label: "Status",
      customClass: "text-center",
      render: ({ readStatus }: { readStatus: "read" | "unread" }) => {
        const statusStyles = {
          read: "bg-[#28A745]/[.12] text-[#28A745]",
          unread: "bg-[#FF0000]/[.12] text-[#FF0000]",
        };

        return (
          <div
            className={`${statusStyles[readStatus]} font-medium rounded-full text-center w-20 capitalize mx-auto py-0.5`}
          >
            {readStatus}
          </div>
        );
      },
    },
  ];


  const handleEdit = (rowKey: any) => {
    // Implement edit logic here
    router.push(`/admin/notification/update/${rowKey}`);
  };

  const handleDelete = (rowKey: any) => {
    // Implement delete logic here
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteNotification(rowKey);
        await tagRevalidate('notification')
      }
    })
  };


  return (
    <Table
      title="Notifications"
      caption={
        <div>
          <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </h1>
          <h2 className="hidden print:block text-black text-xl font-bold underline">
            Notifications list
          </h2>
        </div>
      }
      columns={columns}
      data={notifications}
      uniqueKey="_id"
      customTableClass="print:font-arial"
      customTdClass="py-0.5 print:py-0"
      customTfClass="text-right whitespace-nowrap"
      create={role === "super_admin" ? "/admin/notification/create" : undefined}
      action={role === "super_admin" ? true : false}
      customActionClass="bg-transparent"
      onEdit={handleEdit}
      onDelete={role === "super_admin" && handleDelete}
      responsive
      searchServer
      searchPlaceholder="Search by message"
      tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
      sort
      print
      tableHover
      serialized
      pagination
      totalPages={totalPages}
      limit={limit}
      backBtn={true}
    />
  );
}
