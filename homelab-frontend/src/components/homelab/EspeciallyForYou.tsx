'use client'

import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/free-mode'
import 'swiper/css/pagination'
import { FreeMode } from 'swiper/modules'
import Link from 'next/link'

const cards = [
    {
        icon: '/image/icon/contact-center.webp',
        title: 'Call Now',
        subtitle: 'Order',
        description: '📞 01337460997',
        btnText: 'Call To Order',
        bg: 'from-[#fffef9] to-[#fe964a]',
        link: 'tel:01337460997',
        target: '_self'
    },
    {
        icon: '/image/icon/prescription-icon.webp',
        title: 'Find Test!',
        subtitle: 'Can not',
        description: 'Upload Your',
        btnText: 'Prescription',
        bg: 'from-[#fffef9] to-[#10adbe]',
        link: '/upload-prescription',
        target: '_self'
    },
    {
        icon: '/image/icon/whatsapp-icon.webp',
        title: 'Via WhatsApp',
        subtitle: 'Order',
        description: '01337-460997',
        btnText: 'Call Now',
        bg: 'from-[#fffef9] to-[#5cd163]',
        link: 'https://wa.me/8801337460997',
        target: '_blank',
    },

    {
        icon: '/image/icon/lab-test-icon.webp',
        title: '20% OFF',
        subtitle: 'UPTO',
        description: 'Home Collection',
        btnText: 'Lab Test',
        bg: 'from-[#fffef9] to-[#fd6a6a]',
        link: '/diagnostic',
        target: '_self'
    },
    {
        icon: '/image/icon/package-icon.png',
        title: '30% OFF',
        subtitle: 'UPTO',
        description: 'Health Package',
        btnText: 'Health Care',
        bg: 'from-[#fffef9] to-[#7eb900]',
        link: '/package',
        target: '_self'
    }
]

export default function EspeciallyForYou() {
    return (
        <div className="md:py-4 px-4 container">
            <h2 className="md:block hidden text-2xl font-bold text-center text-gray-900">Especially <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">For You</span></h2>
            <Swiper
                slidesPerView={2.2}
                spaceBetween={12}
                freeMode={true}
                modules={[FreeMode]}
                className="w-full"
                breakpoints={{
                    640: { slidesPerView: 3.2, spaceBetween: 16 },
                    1024: { slidesPerView: 4, spaceBetween: 16 },
                    1280: { slidesPerView: 5, spaceBetween: 16 },
                }}
            >
                {cards.map((card, index) => (
                    <SwiperSlide
                        key={index}
                        className="rounded-2xl bg-gradient-to-br md:py-10 py-4 min-h-full"
                        style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-from), var(--tw-gradient-to))` }}
                    >
                        <div className={`rounded-2xl rounded-tr-[50%] sm:p-4 p-3 sm:min-h-[215px] flex flex-col justify-between bg-gradient-to-br min-h-full ${card.bg} relative`}>
                            <div className='w-full sm:pt-6 pt-4 text-nowrap'>
                                <div className="mb-2 flex justify-between items-baseline gap-2 w-full">
                                    <div className="text-base text-gray-700 font-semibold">{card.subtitle}</div>
                                    <div className="rounded-full absolute top-0 right-0">
                                        <img src={`${card.icon}`} alt={card.title} className='sm:w-16 w-12 sm:h-16 h-12' />
                                    </div>
                                </div>
                                <div className="md:text-xl sm:text-lg text-base font-bold text-black mb-1">{card.title}</div>
                                <div className="md:text-lg sm:text-base text-sm font-semibold text-gray-800">{card.description}</div>
                            </div>
                            <Link href={card?.link} target={card?.target} className="mt-6 bg-white text-base leading-tight font-semibold text-center py-1 min-h-11 grid place-items-center rounded-xl text-green-700 hover:bg-gray-100 transition">
                                {card.btnText}
                            </Link>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    )
}
