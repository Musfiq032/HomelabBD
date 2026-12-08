import { getUserServer, isUserExist } from "@/lib/user";
import { redirect } from "next/navigation";
import "core-js";
import { getAllNotifications } from "@/api-services/notification/getAllNotifications";
import UserHomePage from "./component/UserHomePage";

export default async function Home() {
  const isUserLogin = await isUserExist();

  if (!isUserLogin) {
    redirect("/login");
  }

  const user = await getUserServer();

  if (!user) {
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

  const notifications = [
    ...notificationsAllRes?.data,
    ...notificationsUserRes?.data,
  ];


  return (
    <UserHomePage notifications={notifications} user={user} />
  );
}