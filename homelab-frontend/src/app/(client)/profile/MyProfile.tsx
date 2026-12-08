// app/profile/page.tsx
'use client';

import { useState } from 'react';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { removeEmptyFields } from '@/lib/removeEmptyFields';
import { updateMyProfile } from '@/api-services/user/updateMyProfile.';
import Button from '@/components/ui/button/Button';
import { useUser } from '@/providers/UserProvider';

export default function MyProfileForm({ user }: { user: any }) {
  const [loading, setLoading] = useState(false)
  const { setUser } = useUser()

  const [userData, setUserData] = useState({
    name: user?.name,
    email: user?.email,
    gender: user?.gender,
    address: user?.address,
    status: user?.status,
  });

  // Generate initials from name
  const getInitials = (name: string) => {
    return name.split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = userData;

      const nonEmptyPayload = removeEmptyFields(payload);

      const result = await updateMyProfile(nonEmptyPayload);

      if (result?.success === true) {
        setUser(result?.data)
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 sm:py-8 py-4">
      <div className="max-w-4xl  mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-6 sm:px-12">
            <div className="flex flex-col sm:flex-row justify-between items-center">
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-300 rounded-full flex items-center justify-center">
                    <span className="sm:text-3xl text-2xl font-bold text-blue-800">
                      {getInitials(userData?.name)}
                    </span>
                  </div>
                  <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 border-2 border-blue-500">
                    <LockClosedIcon className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="sm:ml-6 ml-3">
                  <h1 className="md:text-2xl text-lg font-bold text-white">{userData?.name}</h1>
                  <p className="text-blue-100 sm:mt-1">{user?.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 gap-4">
              <ProfileField
                label="Full Name"
                name="name"
                value={userData?.name}
                onChange={handleInputChange}
              />


              <ProfileField
                label="Email"
                name="email"
                value={userData?.email}
                onChange={handleInputChange}
                type="email"
              />


              <div className='md:col-span-2'>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={userData?.gender}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">--Select Gender--</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>


              <div className="md:col-span-2">
                <ProfileField
                  label="Address"
                  name="address"
                  value={userData?.address}
                  onChange={handleInputChange}
                  multiline
                />
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Button type="submit" loading={loading} variant="primary" className="md:w-auto w-full justify-center px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all transform hover:-translate-y-0.5">
                Update Profile
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Reusable Profile Field Component
function ProfileField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  multiline = false
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  multiline?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 md:mb-2 mb-1">
        {label}
      </label>
      {
        multiline ? (
          <textarea
            name={name}
            value={value}
            onChange={onChange}
            rows={3}
            className="w-full md:px-4 px-3 md:py-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        ) : (
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        )
      }
    </div>
  );
}