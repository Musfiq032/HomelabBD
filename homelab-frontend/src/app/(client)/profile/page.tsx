import React from 'react'
import { getMyProfile } from '@/api-services/user/myProfile';
import MyProfileForm from './MyProfile';

export default async function Profile() {
    const { data } = await getMyProfile();   
    
    return (
     <MyProfileForm user={data} />
    )
}
