'use client';

import { motion } from 'framer-motion';
import { Star, Play, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Teacher } from '../lib/types/teacher';

interface SearchTeacherCardProps {
  teacher: Teacher;
  index: number;
}

const SearchTeacherCard = ({ teacher, index }: SearchTeacherCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-[#121620]/80 backdrop-blur-xl rounded-[2.25rem] border border-[#1b2131]/60 p-6 hover:border-[#0ae448]/40 hover:shadow-2xl transition-all duration-500 group select-none flex flex-col justify-between"
    >
      <div className="flex gap-6">
        {/* Left: Image */}
        <div className="relative w-24 h-24 flex-shrink-0 select-none">
          <img
            src={teacher.avatarUrl || 'https://images.unsplash.com/photo-1544717297-fa154daaf762?w=100&h=100&fit=crop'}
            alt={teacher.name}
            className="w-full h-full object-cover rounded-2xl border border-[#1b2131]"
          />
          <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#0ae448] rounded-full flex items-center justify-center border-2 border-[#121620]">
            <Play className="w-3 h-3 text-[#0b0c10] fill-[#0b0c10] ml-0.5" />
          </div>
        </div>

        {/* Right: Top Info */}
        <div className="flex-1 select-none">
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-xl font-black text-white">{teacher.name}</h3>
            <div className="flex items-center gap-1 bg-[#0ae448]/10 px-2 py-0.5 rounded-lg border border-[#0ae448]/20">
              <Star className="w-3.5 h-3.5 text-[#0ae448] fill-[#0ae448]" />
              <span className="text-xs font-black text-[#0ae448]">4.9</span>
            </div>
          </div>
          <p className="text-[#0ae448] text-sm font-bold tracking-tight mb-3">{teacher.specialty}</p>
          
          <div className="flex flex-wrap gap-2">
            {['Calculus', 'Algebra', 'SAT Prep'].map((tag) => (
              <span key={tag} className="px-3 py-1 bg-[#0ae448]/5 text-[#0ae448] text-[10px] font-black uppercase tracking-widest rounded-lg border border-[#0ae448]/20">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Info */}
      <div className="mt-8 flex items-center justify-between pt-6 border-t border-[#1b2131]/60">
        <div className="flex items-baseline gap-1 select-none">
          <span className="text-3xl font-black text-white">${teacher.hourlyRate || 45}</span>
          <span className="text-xs text-slate-500 font-bold tracking-wider uppercase ml-1">/hour</span>
        </div>
        
        <Link href={`/tutor/${teacher.id}`} className="bg-[#0ae448] hover:brightness-110 text-[#0b0c10] font-black px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-[#0ae448]/10 select-none uppercase tracking-widest text-xs">
          Book Trial
        </Link>
      </div>
    </motion.div>
  );
};

export default SearchTeacherCard;
