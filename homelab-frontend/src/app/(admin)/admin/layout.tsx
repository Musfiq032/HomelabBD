"use client";

import { redirect } from "next/navigation";
import SidebarAdmin from "@/components/ui/sidebar/SidebarAdmin";
import { getUser } from "@/lib/getUser";
import { useEffect, useState } from "react";
import { getAllPermissionsClient } from "@/api-services/permission/getAllPermissionsClient";
import HeaderAdmin from "@/components/ui/header/HeaderAdmin";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [permissions, setPermissions] = useState<any[]>([]); // State for permissions

  const handleSidebarCollapsed = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const user = getUser();

  useEffect(() => {
    if (!user || !(user.role === "admin" || user.role === "super_admin")) {
      redirect("/");
    }
  }, [user]);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const { data } = await getAllPermissionsClient("fields=name _id");
        setPermissions(data || []);
      } finally {

      }
    };

    fetchPermissions();
  }, []);

  return (
    <div className="flex w-full overflow-hidden">
      <div className={`fixed left-0 ${sidebarCollapsed ? "w-0" : "w-64"}`}>
        <SidebarAdmin
          handleSidebarCollapsed={handleSidebarCollapsed}
          user={user}
        />
      </div>
      <div className={`w-full ${sidebarCollapsed ? "pl-0" : "pl-64"}`}>
        <div
          style={{
            width: `calc(100% - ${sidebarCollapsed ? "0px" : "256px"})`,
            zIndex: 999,
          }}
          className="fixed top-0"
        >
          <HeaderAdmin
            handleSidebarCollapsed={handleSidebarCollapsed}
            user={user}
          />
        </div>
        <div className="2xl:px-4 px-3 2xl:py-3 py-4 2xl:mt-14 mt-11">{children}</div>
      </div>
    </div>
  );
}
