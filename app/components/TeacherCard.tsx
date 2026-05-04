'use client';

import { motion } from 'framer-motion';
import { Star, CheckCircle2, Play } from 'lucide-react';
import Link from 'next/link';
import { Teacher } from '../lib/types/teacher';

interface TeacherCardProps {
  teacher: Teacher;
  index: number;
}

const TeacherCard = ({ teacher, index }: TeacherCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="bg-[#121620]/80 backdrop-blur-xl rounded-[2.5rem] border border-[#1b2131]/60 overflow-hidden group hover:border-[#0ae448]/40 hover:shadow-[0_25px_60px_-12px_rgba(10,228,72,0.12)] transition-all duration-300 select-none flex flex-col h-full cursor-pointer select-none"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/4] overflow-hidden select-none">
        <img
          src={teacher.avatarUrl || 'https://images.unsplash.com/photo-1544717297-fa154daaf762?w=400&h=500&fit=crop'}
          alt={teacher.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 select-none select-none pointer-events-none"
        />
        
        {/* Rating Badge */}
        <div className="absolute top-4 right-4 bg-[#0b0c10]/80 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-md border border-[#1b2131]/60 select-none">
          <Star className="w-3.5 h-3.5 text-[#0ae448] fill-[#0ae448]" />
          <span className="text-xs font-black text-[#0ae448]">4.9</span>
        </div>

        {/* Video Play Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40">
          <div className="w-14 h-14 bg-[#0ae448] rounded-full flex items-center justify-center shadow-2xl scale-95 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 text-[#0b0c10] fill-[#0b0c10] ml-0.5" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-6 flex flex-col flex-1 justify-between select-none">
        <div>
          <h3 className="text-xl font-black text-white mb-1 select-none">{teacher.name}</h3>
          <p className="text-slate-400 text-xs font-bold tracking-tight mb-4 select-none">{teacher.specialty}</p>

          <div className="flex items-center justify-between mb-6 select-none">
            <div className="flex items-baseline gap-1 select-none">
              <span className="text-2xl font-black text-[#0ae448] select-none">${teacher.hourlyRate || 45}</span>
              <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase ml-1 select-none">/ hr</span>
            </div>
            
            <div className="flex items-center gap-1 bg-[#0ae448]/5 text-[#0ae448] border border-[#0ae448]/20 px-3 py-1.5 rounded-xl select-none">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="text-[9px] font-black uppercase tracking-widest leading-none select-none">Top Rated</span>
            </div>
          </div>
        </div>

        <Link href={`/tutor/${teacher.id}`} className="block w-full text-center py-4 rounded-xl bg-[#0ae448] hover:brightness-110 text-[#0b0c10] font-black text-xs uppercase tracking-widest hover:scale-[1.01] transition-all shadow-lg shadow-[#0ae448]/5 select-none">
          Book Trial
        </Link>
      </div>
    </motion.div>
  );
};

export default TeacherCard;
