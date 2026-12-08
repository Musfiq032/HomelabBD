import CouponTable from "./CouponTable";
import { getAllCoupons } from "@/api-services/coupon/getAllCoupons";

export default async function CouponPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "50";
  const query = searchParams["query"] ?? "";

  const { data: coupons, meta } = await getAllCoupons(`sort=status name -_id&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=code type value maxDiscount minOrderAmount globalLimit userLimit validFrom validTo description isActive`)

  return (
    <div className="card pb-4">
      <CouponTable coupons={coupons} totalPages={meta.total ?? 0} limit={Number(limit)} />
    </div>
  );
}
