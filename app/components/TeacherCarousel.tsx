'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { useTeachers } from '../lib/hooks/useTeachers';
import TeacherCard from './TeacherCard';
import { Loader2, AlertTriangle } from 'lucide-react';

const TeacherCarousel = () => {
  const { data: teachers, isLoading, isError } = useTeachers();

  if (isLoading) {
    return (
      <div className="flex justify-center py-20 select-none">
        <Loader2 className="w-10 h-10 text-[#0ae448] animate-spin" />
      </div>
    );
  }

  if (isError || !teachers) {
    return null;
  }

  return (
    <div className="teacher-carousel-container relative pb-12 select-none">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={30}
        slidesPerView={1}
        pagination={{ clickable: true }}
        breakpoints={{
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
          1280: { slidesPerView: 4 },
        }}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        className="pb-16"
      >
        {teachers.map((teacher, i) => (
          <SwiperSlide key={teacher.id}>
            <TeacherCard teacher={teacher} index={i} />
          </SwiperSlide>
        ))}
      </Swiper>
      
      <style jsx global>{`
        .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: #1b2131;
          border: 1px solid #1b2131;
          opacity: 1;
        }
        .swiper-pagination-bullet-active {
          background: #0ae448 !important;
          border-color: #0ae448 !important;
          width: 28px;
          border-radius: 6px;
          transition: all 0.3s ease-in-out;
        }
        .swiper-button-next, .swiper-button-prev {
          color: #0ae448;
          background: #121620;
          border: 1px solid #1b2131;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        .swiper-button-next:after, .swiper-button-prev:after {
          font-size: 16px;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
};

export default TeacherCarousel;
