'use client';

import { useActionState, useEffect, useState } from 'react';
import { LockClosedIcon, UserCircleIcon, EyeIcon, EyeSlashIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { loginUser } from './actions';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/providers/UserProvider';

const initialState = {
  user: null,
  message: "",
};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginUser, initialState);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';


  const { setUser, user } = useUser(); // from context


  // Effect to handle successful login
  useEffect(() => {
    if (user) {
      router.push(redirectTo);
    }
    if (state.message === "Login successful") {
      setUser(state?.user);

      router.push(redirectTo); // Redirect to the original page
    }
  }, [state.message, router, setUser]);

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-[calc(100vh-100px)] bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col justify-center px-4 sm:px-6 sm:py-12">
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="bg-white py-6 px-4 shadow-md rounded-lg sm:px-8">
          <h2 className="text-center text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
            Login
          </h2>
          {/* <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          </div> */}
          <form className="space-y-4" action={formAction}>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserCircleIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  autoComplete="tel"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="py-2 pl-10 pr-3 text-sm block w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="017XXXXXXXXX"
                  maxLength={11}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="py-2 pl-10 pr-10 text-sm block w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <EyeIcon className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {state?.message && (
              <p className={`text-sm ${state.message === 'Login successful' ? 'text-green-600' : 'text-red-500'}`}>
                {state.message}
              </p>
            )}

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span>Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-primary-dark hover:text-blue-500">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={pending}
              className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all ${pending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {pending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Don't have account?
                </span>
              </div>
            </div>

            <Link
              href={`/signup${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
              className="mt-4 w-full flex items-center justify-center py-2 px-4 rounded-md shadow-sm text-sm font-medium text-primary-dark bg-white border border-gray-300 hover:bg-gray-50"
            >
              Create New Account
              <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}