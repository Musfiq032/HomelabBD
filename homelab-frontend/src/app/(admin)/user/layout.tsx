import { getAllNotifications } from "@/api-services/notification/getAllNotifications";
import HeaderAdmin from "@/components/ui/header/HeaderAdmin";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUserServer();

  if (!user || !(['super_admin', 'admin', 'account_admin', 'rent_collector', 'hr_admin'].includes(user.role))) {
    redirect("/login");
  }

  const [notificationsAllRes, notificationsUserRes] = await Promise.all([
    getAllNotifications(
      `sort=-createdAt&accessType[ne]=user&fields=message readStatus link createdAt&limit=10`
    ),
    getAllNotifications(
      `sort=-createdAt&accessType=user&user=${user?._id}&fields=message readStatus link createdAt&limit=5`
    ),
  ]);

  const notifications = [...notificationsAllRes?.data, ...notificationsUserRes?.data];


  return <div>
    {/* <Sidebar user={user} permissions={permissionsRes?.data} /> */}
    <div className="w-full">
      <div className="sticky top-0 z-[999]">
        <HeaderAdmin user={user} notifications={notifications} />
      </div>
      <div className="2xl:p-4 p-3">
        {children}
      </div>
    </div>
  </div>
}
