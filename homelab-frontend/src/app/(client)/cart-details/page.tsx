import React from 'react';
import CartDetailsComponent from './CartDetailsComponent';
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';

const CartDetailsPage = async () => {

    const { data: hospoitals } = await getAllHospitals('status=active&fields=code,imgURL')


    return (
        <>
            <CartDetailsComponent hospitals={hospoitals} />
        </>
    );
};

export default CartDetailsPage;