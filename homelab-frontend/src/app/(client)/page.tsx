import React from 'react';
import FAQComponent from '@/components/homelab/Faq';
import DiagnosticServices from '@/components/homelab/DiagnosticServices';
import Hero from '@/components/homelab/Hero';
import NeedHelpBooking from '@/components/homelab/NeedHelpBooking';
import Link from 'next/link';
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import { getAllBanners } from '@/api-services/banner/getAllBanners';
import { getAllServices } from '@/api-services/service/getAllServices';
import { getAllPackages } from '@/api-services/package/getAllPackages';
import PackageSection from '@/components/homelab/PackageSection';
import Testimonial from '@/components/homelab/Testimonial';
import Image from 'next/image';
import { convertPackages } from '@/helpers/convertPackages';
import MobileSearch from '@/components/homelab/MobileSearch';
import EspeciallyForYou from '@/components/homelab/EspeciallyForYou';

const page = async () => {

  const [labPartnersRes, bannersRes, servicesRes, packagesRes] = await Promise.all([
    getAllHospitals(`status=active&page=1&limit=0&sort=_id&fields=imgURL name code`),
    getAllBanners(`status=active&page=1&limit=0&sort=-_id&fields=imgURL title link target`),
    getAllServices(`status=active&sort=-bookCount -rating&page=1&limit=8&fields=name priceVariant.hospital priceVariant.code priceVariant.price priceVariant.discount description serviceGroup.name rating bookCount servicePeriod slug`),
    getAllPackages(`sort=-bookCount -_id&status=active&limit=6&fields=name imgURL hospital._id hospital.code hospital.name hospital.imgURL services._id services.name services.price discountPercentage bookCount slug&nestedFilter=false`),
  ])

  const labPartners = labPartnersRes?.data || [];
  const banners = bannersRes?.data || [];
  const services = servicesRes?.data || [];
  const packages = packagesRes?.data || [];

  // convert package data
  const convertedPackages = convertPackages(packages)

  // Testimonial data array
  const testimonials = [
    {
      name: "Ayesha Rahman",
      rating: 5,
      comment: "As a busy working mother, Homelabbd has been a lifesaver. The technician arrived right on time and was extremely professional. Got my reports the next day via email!"
    },
    {
      name: "Rafiqul Islam",
      rating: 5,
      comment: "I was skeptical at first but their service exceeded my expectations. The blood collection was painless and the report was very detailed with doctor's notes."
    },
    {
      name: "Nusrat Jahan",
      rating: 4.5,
      comment: "Excellent service for my elderly parents who can't travel easily. The technician was very patient and gentle. The physical report copy was delivered the next day."
    },
    {
      name: "Mohammad Ali",
      rating: 5,
      comment: "I was sick and couldn't go out. Homelabbd sent a technician to my home within an hour. The service was quick and the report was very detailed."
    },
    {
      name: "Subroto Chatterjee",
      rating: 4.5,
      comment: "Homelabbd made my life so much easier. I could book tests from the comfort of my home and the technician was very professional. Got my reports on time."
    }
  ];

  return (
    <div className='homelab'>

      {/* mobile search start */}
      <div className='md:hidden block z-40 invisible'>
        <MobileSearch />
      </div>
      {/*End of  mobile search */}

      {/* hero section start */}
      <Hero slides={banners} />
      {/* End of hero section  */}

      {/* order process start*/}
      <EspeciallyForYou />
      {/* End of order process*/}


      {/* our lab partner section start */}
      <section id="hospitals" className="py-8 md:py-16 bg-gray-100">
        <div className="container mx-auto">
          <div className="text-center md:mb-12 mb-6 px-4">
            <h2 className="text-xl md:text-4xl font-bold text-gray-900 md:mb-3 mb-1">
              Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Trusted Partners</span>
            </h2>
            <p className="md:text-lg text-sm text-gray-600 max-w-2xl mx-auto">Tests processed at leading healthcare facilities across Bangladesh</p>
          </div>

          {/* Logo Grid with Centered Bottom Row */}
          <div className="flex justify-center">
            <div className="flex flex-wrap justify-center md:gap-8 gap-2 w-full max-w-5xl">
              {labPartners.map((lab: any, index: any) => (
                <Link
                  href={`/diagnostic?hospital=${lab.name}`}
                  key={index}
                  className="cursor-pointer flex items-center md:w-1/5 w-1/4 justify-center md:p-4 p-2 hover:scale-105 transition-transform duration-300 bg-white rounded-lg shadow-lg border border-gray-100"
                >
                  <Image
                    width={300}
                    height={150}
                    src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${lab?.imgURL}`}
                    alt={lab?.name}
                    className="max-h-28 w-auto object-contain transition-all duration-500 opacity-80 hover:opacity-100"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Minimal Quality Badge */}
          <div className="md:mt-12 mt-6 text-center">
            <div className="inline-flex items-center text-base text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Quality Certified Partners
            </div>
          </div>
        </div>
      </section>
      {/* End of our lab partner section */}

      <DiagnosticServices services={services} hospitals={labPartners} />

      <NeedHelpBooking />

      {/* package section start */}
      <PackageSection packages={convertedPackages} />
      {/* End of package section */}

      <section id="faqs">
        <FAQComponent />
      </section>

      {/* Testimonial section start */}
      <Testimonial testimonials={testimonials} />
      {/* End of Testimonial section */}

      <section className="py-16 bg-gradient-to-r from-primary to-secondary text-white relative">
        <div className="container mx-auto px-4 text-center z-10 relative">
          <h2 className="text-3xl font-bold mb-6">Ready to Get Tested?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">Book your home sample collection today and experience convenient healthcare.</p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/diagnostic" className="px-8 py-4 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition shadow-lg">
              <i className="fas fa-calendar-day mr-2"></i>Book a Test Now
            </Link>
            <a href="tel:01337460997" className="px-8 py-4 border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-primary transition">
              <i className="fas fa-phone-alt mr-2"></i>Call: 01337-460997
            </a>
          </div>
        </div>
        <div className="absolute inset-0 bg-[url('/image/wave-dots.png')] bg-cover bg-center opacity-60 z-0" />
      </section>

    </div>
  );
};

export default page;