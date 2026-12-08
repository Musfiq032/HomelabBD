'use client';

import Head from 'next/head';
import Link from 'next/link';
import ServiceCard from './ServiceCard';

export default function DiagnosticServices({ services, hospitals }: { services: any[], hospitals: any }) {

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 md:py-16 py-8 px-4 sm:px-6">
      <Head>
        <title>Modern Diagnostic Services</title>
        <meta name="description" content="Comprehensive diagnostic services with transparent pricing" />
      </Head>

      <section>
        <div className='container'>
          <div className="md:text-center md:mb-16 mb-8 flex md:block items-center justify-between">
            <div>
              <h1 className="text-lg lg:text-4xl font-bold text-gray-700 md:mb-4">
                Most Booked <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Tests</span>
              </h1>
              <p className="md:block hidden text-lg text-gray-600 max-w-3xl mx-auto">
                Comprehensive testing solutions delivered to your doorstep with professional care and accurate results.
              </p>
            </div>
            <Link href={`/diagnostic`} className="bg-white text-primary-dark font-medium py-0.5 px-2 rounded border border-primary-dark hover:bg-blue-50 transition-colors duration-300 md:hidden inline-block text-nowrap">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 md:gap-5 gap-3">
            {services.map((service) => (
              <ServiceCard key={service?._id} service={service} hospitals={hospitals} />
            ))}
          </div>

          <div className="md:mt-16 mt-8 text-center">
            <Link href={`/diagnostic`} className="bg-white text-primary-dark font-semibold py-3 px-8 rounded-lg border-2 border-primary-dark hover:bg-blue-50 transition-colors duration-300 inline-block">
              View All Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
