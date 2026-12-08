import React from 'react';
import CheckoutForm from './CheckoutForm';
import { getAllThanas } from '@/api-services/bd/thana/getAllThanas';
import { getAvailableCoupons } from '@/api-services/coupon/getAvailableCoupons';


const CheckoutPage = async () => {

  const [thanas, availableCoupons] =
    await Promise.all([
      getAllThanas("sort=name&district_id=1&fields=name district_id"),
      getAvailableCoupons()
    ]);


  return (
    <CheckoutForm thanas={thanas?.data} availableCoupons={availableCoupons?.data || []} />
  );
};

export default CheckoutPage;