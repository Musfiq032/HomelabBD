"use client";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/getUser";
import SidebarHR from "@/components/ui/sidebar/SidebarHR";
import { getAllNotificationsClient } from "@/api-services/notification/getAllNotificationsClient";
import { useEffect, useState } from "react";
import HeaderAdmin from "@/components/ui/header/HeaderAdmin";

export default function HRLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const handleSidebarCollapsed = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const user = getUser();
  const allowedRoles = new Set([
    "super_admin",
    "admin",
    "account_admin",
    "hr_admin",
  ]);

  useEffect(() => {
    if (!user || !allowedRoles.has(user.role)) {
      redirect("/");
    }
  }, [user]);

  useEffect(() => {
    const fetchPermissionsAndNotifications = async () => {
      try {
        if (
          !(
            user!.role === "super_admin" ||
            user!.role === "admin" ||
            (user?.permission && user?.permission.includes("hr-management"))
          )
        ) {
          redirect("/");
        }

        const [notificationsAllRes, notificationsUserRes] =
          await Promise.all([
            getAllNotificationsClient(
              `sort=-readStatus -createdAt&accessType=all&fields=message readStatus createdAt&limit=5`
            ),
            getAllNotificationsClient(
              `sort=-readStatus -createdAt&accessType=user&user=${user?._id}&fields=message readStatus createdAt&limit=5`
            ),
          ]);

        const allNotifications = [
          ...(notificationsAllRes?.data || []),
          ...(notificationsUserRes?.data || []),
        ];

        // Sort: Unread messages first, then by newest createdAt
        allNotifications.sort((a, b) => {
          if (a.readStatus === b.readStatus) {
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          }
          return a.readStatus === "unread" ? -1 : 1;
        });

        setNotifications(allNotifications);
      } finally {

      }
    };

    fetchPermissionsAndNotifications();
  }, []);

  return (
    <div className="flex w-full overflow-hidden">
      <div className={`fixed left-0 ${sidebarCollapsed ? "w-0" : "w-60"}`}>
        <SidebarHR handleSidebarCollapsed={handleSidebarCollapsed} />
      </div>
      <div className={`w-full ${sidebarCollapsed ? "pl-0" : "pl-60"}`}>
        <div
          style={{
            width: `calc(100% - ${sidebarCollapsed ? "0px" : "240px"})`,
            zIndex: 999,
          }}
          className="fixed top-0"
        >
          <HeaderAdmin
            handleSidebarCollapsed={handleSidebarCollapsed}
            user={user}
            notifications={notifications}
          />
        </div>
        <div className="2xl:px-4 px-3 2xl:py-3 py-4 2xl:mt-14 mt-11">{children}</div>
      </div>
    </div>
  );
}
