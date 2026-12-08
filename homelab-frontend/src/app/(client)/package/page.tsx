import NeedHelpBooking from '@/components/homelab/NeedHelpBooking';
import FAQComponent from '@/components/homelab/Faq';
import { getAllPackages } from '@/api-services/package/getAllPackages';
import SearchControl from '@/components/ui/SearchControl';
import Pagination from '@/components/ui/Pagination';
import { GroupByHelper } from '@/helpers/groupByHelper';
import PackageSlide from './PackageSlide';
import Link from 'next/link';

const PackagesPage = async (
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
    }
) => {
    const searchParams = await props.searchParams;
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "30";
    const query = searchParams["query"] ?? "";


    const { data: packages, meta } = await getAllPackages(`status=active&sort=-bookCount -_id&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=name imgURL hospital._id hospital.code hospital.name hospital.imgURL services._id services.name services.price discountPercentage serviceGroup bookCount slug&nestedFilter=true`);

    const packageGroup = GroupByHelper.groupBy(
        packages,
        ({ serviceGroup }: { serviceGroup: any }) => serviceGroup?.name
    );

    // Updated nature background with better contrast
    const desktopBgImage = 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80';

    return (
        <>
            <div className="min-h-screen bg-gray-50">
                {/* Enhanced Desktop Header */}
                <div className="hidden md:block relative bg-cover bg-center" style={{
                    backgroundImage: `linear-gradient(rgba(0, 80, 50, 0.85), rgba(0, 60, 40, 0.85)), url(${desktopBgImage})`,
                    height: '180px', // Slightly taller for better visual impact
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                    <div className="container mx-auto px-4 h-full flex flex-col justify-center">
                        <div className="text-center mb-4">
                            <h1 className="text-3xl font-bold text-white mb-1">
                                Find Your Perfect <span className="text-green-300">Health Package</span>
                            </h1>
                            <p className="text-white/90 text-lg">
                                Comprehensive tests tailored to your needs
                            </p>
                        </div>

                        {/* Prominent Search Box */}
                        <div className="max-w-2xl mx-auto relative w-full">
                            <SearchControl
                                placeholder='Search for health packages or tests name...'
                                className='w-full pl-12 pr-6 py-4 border-0 rounded-xl bg-white shadow-lg focus:ring-4 focus:ring-green-300 focus:outline-none text-gray-800 text-base'
                                iconClassName="left-4 text-gray-400 h-5 w-5"
                            />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-dark hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-all">
                                Search
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Header (Sticky with Search) */}
                <div className="md:hidden bg-white sticky top-5 z-30 pt-4 pb-4 shadow-sm">
                    <div className="container mx-auto px-4">
                        <h1 className="text-xl font-bold text-gray-900 mb-3">
                            Health Packages
                        </h1>
                        <div className="relative">
                            <SearchControl
                                placeholder='Search packages...'
                                className='w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-100 focus:ring-2 focus:ring-primary focus:outline-none text-gray-800'
                                iconClassName="left-3 text-gray-400"
                            />
                        </div>
                    </div>
                </div>

                {/* Packages  */}
                <div className="container mx-auto px-4 py-8">
                    {
                        Object.entries(packageGroup).length > 0 ? Object.entries(packageGroup).map(([key, value]) => (
                            <div key={key}>
                                {/* <h2 className='text-xl font-semibold mb-4 flex items-center text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary border-b pb-2 border-gray-200'>
                                    <span className="w-2 h-6 bg-primary mr-2 rounded-full "></span>
                                    {key}
                                </h2> */}

                                {value?.length > 0 ? (
                                    <PackageSlide packages={value} title={key} />
                                ) : (
                                    <div className="bg-white rounded-xl shadow-sm p-6 text-center max-w-xl mx-auto border border-gray-100">
                                        <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <h3 className="mt-3 text-lg font-medium text-gray-800">No packages found</h3>
                                        <Link href={'/'} className="inline-block mt-4 px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium">
                                            Go to Home
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )) :
                            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <h3 className="mt-2 text-lg font-medium text-gray-900">No package found</h3>
                                <p className="mt-1 text-gray-500">Try adjusting your filters to find what you're looking for.</p>
                            </div>
                    }

                    {/* Pagination */}
                    {meta?.total > limit && (
                        <div className='mt-8'>
                            <Pagination
                                limit={limit}
                                total={meta?.total}
                                totalPages={meta?.page}
                                baseLimit={9}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Need Help Section */}
            <NeedHelpBooking />

            {/* FAQ Section */}
            <div className="container mx-auto px-4 py-10">
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <FAQComponent />
                </div>
            </div>
        </>
    );
};

export default PackagesPage;