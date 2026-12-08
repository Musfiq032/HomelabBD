import { getAllRatings } from "@/api-services/rating/getAllRatings";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import FeedBackTable from "./feedBackTable";

export default async function FeedBack(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;

  const page = searchParams['page'] ?? '1'
  const limit = searchParams['limit'] ?? '30'
  const query = searchParams["query"] ?? "";

  const user = await getUserServer();


  if (!["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"].includes(user!.role)) {
      redirect("/");
  }

  if (!((user?.permission).includes('feedback-management'))) {
      redirect("/");
  }

  const { data: feedbacks, meta } = await getAllRatings(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}`);

  return (
    <div className="card pb-4 px-4">
      <FeedBackTable feedbacks={feedbacks} totalPages={meta.total ?? 0} limit={Number(limit)} user={user} />
    </div>
  );
}
