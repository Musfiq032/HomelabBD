import { getUserServer } from "@/lib/user";
import { getAllSMSDrafts } from "@/api-services/sms-draft/getAllSMSDrafts";
import DraftSMSTableTable from "./draftSMSTableTable";
import { redirect } from "next/navigation";

export default async function DraftSMS(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  
     if (
      !(
        user!.role === "super_admin" ||
        user!.role === "admin" ||
        (user?.permission && user?.permission.includes('marketing-management'))
      )
    ) {
      redirect("/");
    }

  const { data: draftSMSs, meta } = await getAllSMSDrafts(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=message _id status`
  );
  return (
    <div className="card pb-4">
      <DraftSMSTableTable
        draftSMSs={draftSMSs}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
