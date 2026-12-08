import { getAllOrders } from "@/api-services/order/getAllOrders";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import PatientTable from "./patientTable";

export default async function PatientPage(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;

  const page = searchParams['page'] ?? '1'
  const limit = searchParams['limit'] ?? '100'
  const query = searchParams["query"] ?? "";

  const user = await getUserServer();

  if (!["super_admin", "admin", "account_admin", "rent_collector", "hr_admin"].includes(user!.role)) {
    redirect("/");
  }

  const { data: orders, meta } = await getAllOrders(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=patient`);

  const patients = orders.map((item: any) => item.patient)// extract patient data from order

  return (
    <div className="card pb-4 px-4">
      <PatientTable patients={patients} totalPages={meta.total ?? 0} limit={Number(limit)} />
    </div>
  );
}
