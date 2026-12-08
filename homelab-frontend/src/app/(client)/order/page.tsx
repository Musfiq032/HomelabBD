import React from 'react';
import OrderHistory from './OrderHistory';
import { getMyOrders } from '@/api-services/order/getMyOrders';

const OrderHistoryPage = async (
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) => {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "6";
  const query = searchParams["query"] ?? "";
  let status = searchParams["status"] ?? "";

  const { data, meta } = await getMyOrders(`sort=-_id&page=${page}&limit=${limit}${query && `&search=${query}`}${status && `&status=${status}`}&nestedFilter=false`);

  const { total, page: totalPages } = meta || { total: 0, totalPages: 0 };

  return (
    <>
      <OrderHistory orders={data} total={total} limit={limit} totalPages={totalPages} />
    </>
  );
};

export default OrderHistoryPage;