import { getUserServer } from "@/lib/user";
import SMSForm from "./SMSForm";
import { redirect } from "next/navigation";
import { getAllSMSDrafts } from "@/api-services/sms-draft/getAllSMSDrafts";

const SMSCreatePage = async () => {

  const user = await getUserServer();

  if (
    !["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "receptionist", "general_user"].includes(user!?.role)
  ) {
    redirect("/");
  }

  if (
    !(
      user!.role === "super_admin" ||
      user!.role === "admin" ||
      (user?.permission && user?.permission.includes('marketing-management'))
    )
  ) {
    redirect("/");
  }


  const [SMSDrafts] =
    await Promise.all([
      getAllSMSDrafts(`fields=message`),
    ]);

  return (
    <SMSForm SMSDrafts={SMSDrafts?.data || []} />
  );
};

export default SMSCreatePage;
