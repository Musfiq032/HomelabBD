'use client';

import FAQComponent from '@/components/homelab/Faq';
import NeedHelpBooking from '@/components/homelab/NeedHelpBooking';
import ServiceCard from '@/components/homelab/ServiceCard';
import Pagination from '@/components/ui/Pagination';
import SearchControl from '@/components/ui/SearchControl';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useTransition } from 'react';


const AllDiagnostics = ({ categories, hospitals, services, total, limit, totalPages }: { categories: any, hospitals: any, services: any, total: any, limit: any, totalPages: any }) => {

    // loading implement
    const [isLoading, setIsLoading] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Next.js hooks for search params and routing
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    const router = useRouter()

    const params = new URLSearchParams(searchParams);

    // Debounced search handler
    const handleFilter = async (key: string, velue: string) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const params = new URLSearchParams(searchParams);
        if (velue.trim()) {
            params.set(key, velue);
            params.set("page", "1");
        } else {
            params.delete("key");
            params.delete("page");
        }

        startTransition(() => {
            replace(`${pathname}?${params.toString()}`);
        });

    };

    // delete all filters
    const handleDeleteAllFilters = () => {
        const params = new URLSearchParams(searchParams);
        params.delete('category');
        params.delete('hospital');
        params.delete('page');
        startTransition(() => {
            replace(`${pathname}?${params.toString()}`);
        });
    }

    // delete single filters
    const handleDeleteSingleFilter = async (key: string) => {
        const params = new URLSearchParams(searchParams);
        params.delete(key);
        params.delete('page');
        startTransition(() => {
            replace(`${pathname}?${params.toString()}`);
        });
    }

    // Filter states
    const [activeFilter, setActiveFilter] = useState(params.get('category') || 'All');
    const [activeHospitalFilter, setActiveHospitalFilter] = useState(params.get('hospital') || 'All');
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    // State to track active filters (both category and hospital)
    const [activeFilters, setActiveFilters] = useState<{ type: string, value: string }[]>([]);

    // Close mobile filters when resizing to desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024 && isMobileFiltersOpen) {
                setIsMobileFiltersOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isMobileFiltersOpen]);

    // Function to remove a filter
    const removeFilter = (type: string) => {
        const newFilters = activeFilters.filter(filter => filter.type !== type);
        setActiveFilters(newFilters);

        // Reset the specific filter state
        if (type === 'category') {
            setActiveFilter('All');
        } else if (type === 'hospital') {
            setActiveHospitalFilter('All');
        }
    };

    // Update activeFilters whenever filter states change
    useEffect(() => {
        const newFilters = [];
        if (activeFilter !== 'All') {
            newFilters.push({ type: 'category', value: activeFilter });
        }
        if (activeHospitalFilter !== 'All') {
            newFilters.push({ type: 'hospital', value: activeHospitalFilter });
        }
        setActiveFilters(newFilters);
    }, [activeFilter, activeHospitalFilter]);


    return (
        <>
            <div className="bg-gray-50 min-h-screen">
                {/* Mobile Filter Header (Sticky) - Redesigned Compact Version */}
                <div className="lg:hidden sticky top-6 z-20 bg-white shadow-sm py-3 mb-3 px-4 md:rounded">
                    <div className="container">
                        <h1 className="mb-3 flex items-center gap-2 px-2 text-xl font-bold text-gray-900">
                            Diagnostic services
                        </h1>
                        <div className="flex items-center gap-2">
                            {/* Full-width Search Bar */}
                            <div className="flex-1">
                                <SearchControl
                                    placeholder="Search tests and categories..."
                                    className="w-full pl-8 pr-2 py-2 text-base bg-gray-100 border border-gray-200 rounded-lg focus:ring-primary focus:border-primary"
                                    iconClassName="left-2 text-gray-400"
                                />
                            </div>

                            {/* Filter Button - More Compact */}
                            <button
                                onClick={() => setIsMobileFiltersOpen(true)}
                                className="flex items-center justify-center p-2 text-gray-900 font-medium bg-gray-100 border border-gray-300 rounded-lg hover:bg-blue-50 min-h-[42px]"
                                aria-label="Open filters"
                            >
                                Filter
                            </button>
                        </div>

                        {/* Active Filters Chips - More Compact */}
                        {activeFilters.length > 0 && (
                            <div className="px-2 flex items-center gap-1 mt-2 overflow-x-auto pb-1">
                                <div className="flex flex-nowrap gap-1">
                                    {activeFilters.map((filter) => (
                                        <div
                                            key={filter.type}
                                            className="flex items-center bg-gray-100 rounded-full px-2 py-0.5 text-[13px] whitespace-nowrap"
                                        >
                                            <span className="max-w-[110px] truncate">{filter.value}</span>
                                            <button
                                                onClick={async () => {
                                                    await handleDeleteSingleFilter(filter.type);
                                                    removeFilter(filter.type);
                                                }}
                                                className="text-red-500 hover:text-red-700 ml-0.5"
                                            >
                                                <XMarkIcon className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => {
                                        handleDeleteAllFilters();
                                        setActiveFilters([]);
                                        setActiveFilter('All');
                                        setActiveHospitalFilter('All');
                                    }}
                                    className="text-xs text-red-600 hover:text-red-700 font-medium whitespace-nowrap ml-1 cursor-pointer"
                                >
                                    Clear all
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="container mx-auto px-4 lg:py-8 pb-4">


                    {/* Page Header */}
                    <div className="md:mb-8 mb-4 text-center md:block hidden">
                        <h1 className="text-2xl md:text-4xl font-bold text-gray-900 md:mb-3 mb-1">
                            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Diagnostic</span> Services
                        </h1>
                        <p className="md:text-lg text-sm text-gray-600 max-w-3xl mx-auto">
                            Choose from a wide range of tests with transparent pricing and professional service
                        </p>
                    </div>

                    {/* Mobile Filter Overlay */}
                    {isMobileFiltersOpen && (
                        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden">
                            <div className="fixed md:h-[calc(100vh-100px)] h-[calc(100vh-129px)] inset-y-0 left-0 w-5/6 max-w-sm bg-white px-6 pb-0 overflow-y-auto md:top-[100px] top-[60px] shadow-xl">
                                {/* Header with close button */}
                                <div className="flex justify-between items-center mb-6 pb-4 border-b bg-white border-gray-200 px-6 shadow -mx-6 sticky top-0 pt-6">
                                    <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                                    <button
                                        onClick={() => setIsMobileFiltersOpen(false)}
                                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                                        aria-label="Close filters"
                                    >
                                        <XMarkIcon className="w-6 h-6 text-gray-500 hover:text-gray-700" />
                                    </button>
                                </div>

                                {/* Clear all button (visible when filters are active) */}
                                {activeFilters.length > 0 && (
                                    <div className="mb-6 flex justify-end">
                                        <button
                                            onClick={() => {
                                                handleDeleteAllFilters();
                                                setActiveFilter('All');
                                                setActiveHospitalFilter('All');
                                                setActiveFilters([]);
                                            }}
                                            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center space-x-1.5 cursor-pointer"
                                        >
                                            <span>Clear all</span>
                                            <span className="bg-red-100 text-red-600 rounded-full px-2 py-0.5 text-xs font-bold">
                                                {activeFilters.length}
                                            </span>
                                        </button>
                                    </div>
                                )}

                                {/* Category Filter */}
                                <div className="mb-8">
                                    <h4 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Categories</h4>
                                    <div className="grid gap-1.5">
                                        {categories.map((category: any) => (
                                            <label
                                                key={category?._id}
                                                className={`flex items-top space-x-2 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${activeFilter === category?.name
                                                    ? 'border-primary bg-primary/10'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={activeFilter === category?.name}
                                                    onChange={async () => {
                                                        await handleFilter('category', category?.name);
                                                        setActiveFilter(activeFilter === category?.name ? 'All' : category?.name);
                                                        setIsMobileFiltersOpen(false)
                                                    }}
                                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary shrink-0"
                                                />
                                                <span className={`text-sm -mt-0.5 ${activeFilter === category?.name
                                                    ? 'text-primary font-medium'
                                                    : 'text-gray-700'
                                                    }`}>
                                                    {category?.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Hospitals Filter */}
                                <div className="mb-6">
                                    <h4 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Hospitals</h4>
                                    <div className="space-y-1.5">
                                        {hospitals.map((hospital: any) => (
                                            <label
                                                key={hospital?.name}
                                                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${activeHospitalFilter === hospital.name
                                                    ? 'border-primary bg-primary/10'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={activeHospitalFilter === hospital.name}
                                                    onChange={async () => {
                                                        await handleFilter('hospital', hospital.name);
                                                        setActiveHospitalFilter(activeHospitalFilter === hospital.name ? 'All' : hospital.name);
                                                        setIsMobileFiltersOpen(false)
                                                    }}
                                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                />
                                                <span className={`text-sm ${activeHospitalFilter === hospital.name
                                                    ? 'text-primary font-medium'
                                                    : 'text-gray-700'
                                                    } truncate`}>
                                                    {hospital?.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>




                                {/* Apply/Cancel Buttons */}
                                <div className="sticky bottom-0 bg-white pt-4 pb-2 -mx-6 px-6 border-t border-gray-200">
                                    <button
                                        onClick={() => setIsMobileFiltersOpen(false)}
                                        className="px-4 py-2.5 w-full rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
                                    >
                                        Show Results
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col lg:flex-row 2xl:gap-8 gap-4">


                        {/* Desktop Filters Sidebar */}
                        <div className="lg:w-1/4 hidden lg:block">
                            <div className="bg-white rounded-xl shadow-sm py-6 sticky top-4">
                                {/* Header with clear button */}
                                <div className='flex items-center justify-between mb-6 pb-4 border-b border-gray-100 px-4'>
                                    <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                                    {activeFilters.length > 0 && (
                                        <button
                                            onClick={() => {
                                                handleDeleteAllFilters();
                                                setActiveFilter('All');
                                                setActiveHospitalFilter('All');
                                                setActiveFilters([]);
                                            }}
                                            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center space-x-1.5 transition-colors cursor-pointer"
                                        >
                                            <span>Clear all</span>
                                            <span className="bg-red-50 text-red-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                                                {activeFilters.length}
                                            </span>
                                        </button>
                                    )}
                                </div>

                                {/* Category Filter */}
                                <div className="mb-8">
                                    <h4 className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider px-4">Categories</h4>
                                    <div className="">
                                        <label className="flex items-center space-x-3 cursor-pointer px-4 py-2">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={activeFilter === 'All'}
                                                onChange={async () => {
                                                    await handleFilter('category', 'All');
                                                    setActiveFilter('All');
                                                }}
                                                className="h-4 w-4 shrink-0 border-gray-300 text-primary focus:ring-primary focus:ring-2 focus:ring-offset-2 transition"
                                            />
                                            <span className={`text-sm ${activeFilter === 'All' ? 'text-primary font-medium' : 'text-gray-700'}`}>
                                                All Categories
                                            </span>
                                        </label>

                                        {categories.map((category: any) => (
                                            <label key={category?._id} className={`flex items-center space-x-3 cursor-pointer border-t border-gray-200  px-4 py-2 ${activeFilter === category?.name ? 'bg-primary/10 ' : ' hover:bg-gray-50'}`}>
                                                <input
                                                    type="radio"
                                                    name="category"
                                                    checked={activeFilter === category?.name}
                                                    onChange={async () => {
                                                        await handleFilter('category', category?.name);
                                                        setActiveFilter(category?.name);
                                                    }}
                                                    className="h-4 w-4 shrink-0 border-gray-300 text-primary "
                                                />
                                                <span className={`text-sm ${activeFilter === category?.name ? 'text-primary font-medium' : 'text-gray-700'}`}>
                                                    {category?.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Hospitals Filter */}
                                <div className="mb-6">
                                    <h4 className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider px-4">Hospitals</h4>
                                    <div className="">
                                        <label className="flex items-center space-x-3 cursor-pointer px-4 py-2">
                                            <input
                                                type="radio"
                                                name="hospital"
                                                checked={activeHospitalFilter === 'All'}
                                                onChange={async () => {
                                                    await handleFilter('hospital', 'All');
                                                    setActiveHospitalFilter('All');
                                                }}
                                                className="h-4 w-4 border-gray-300 text-primary focus:ring-primary focus:ring-2 focus:ring-offset-2 transition"
                                            />
                                            <span className={`text-sm ${activeHospitalFilter === 'All' ? 'text-primary font-medium' : 'text-gray-700'}`}>
                                                All Hospitals
                                            </span>
                                        </label>

                                        {hospitals.map((hospital: any) => (
                                            <label key={hospital?.name} className={`flex items-center space-x-3 cursor-pointer py-2 px-4 border-t border-gray-200 hover:bg-gray-50 ${activeHospitalFilter === hospital.name ? 'bg-primary/10' : ''}`}>
                                                <input
                                                    type="radio"
                                                    name="hospital"
                                                    checked={activeHospitalFilter === hospital.name}
                                                    onChange={async () => {
                                                        await handleFilter('hospital', hospital.name);
                                                        setActiveHospitalFilter(hospital.name);
                                                    }}
                                                    className="h-4 w-4 border-gray-300 text-primary "
                                                />
                                                <span className={`text-sm ${activeHospitalFilter === hospital.name ? 'text-primary font-medium' : 'text-gray-700'} truncate`}>
                                                    {hospital?.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>



                        {/* Services Grid */}
                        <div className="lg:w-3/4">
                            {/* Desktop Search and Sort */}
                            <div className="bg-white rounded-xl shadow-sm p-4 2xl:mb-6 mb-4 lg:flex hidden justify-between items-center gap-4">
                                <div className="w-full">
                                    <SearchControl
                                        placeholder="Search tests and categories..."
                                        className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                                        iconClassName="left-3 text-gray-400" />
                                </div>
                            </div>

                            {isPending || isLoading ? (
                                <div className="flex justify-center items-center h-48">
                                    <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                    </svg>
                                </div>
                            ) : (
                                services.length > 0 ? (
                                    <>
                                        <div className="grid  grid-cols-2 md:grid-cols-3 2xl:gap-6 md:gap-4 gap-3">
                                            {services.map((service: any) => (
                                                <ServiceCard key={service?._id} service={service} hospitals={hospitals} />
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <h3 className="mt-2 text-lg font-medium text-gray-900">No services found</h3>
                                        <p className="mt-1 text-gray-500">Try adjusting your filters to find what you're looking for.</p>
                                    </div>
                                )
                            )}

                            {/* pagination start */}
                            <div className='mt-6'>
                                <Pagination
                                    limit={limit}
                                    total={total}
                                    totalPages={totalPages}
                                    baseLimit={18}
                                    onPendingChange={setIsLoading} // 👈 pass state handler
                                />
                            </div>
                            {/* End of pagination */}

                        </div>
                    </div>
                </div>
            </div>
            <NeedHelpBooking />
            <FAQComponent />
        </>
    );
};

export default AllDiagnostics;