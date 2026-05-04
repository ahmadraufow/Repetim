'use client';

import { motion } from 'framer-motion';
import { User, BookOpen } from 'lucide-react';
import { Student } from '../lib/types/student';

interface StudentCardProps {
  student: Student;
  index: number;
}

const StudentCard = ({ student, index }: StudentCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-card rounded-3xl border border-border overflow-hidden group hover:shadow-xl transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={student.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=500&fit=crop'}
          alt={`${student.firstName || ''} ${student.lastName || ''}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Role Badge */}
        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm border border-border/50">
          <BookOpen className="w-3 h-3 text-blue-400" />
          <span className="text-[10px] font-bold uppercase">Student</span>
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <h3 className="text-lg font-bold mb-1">{student.firstName || student.lastName ? `${student.firstName || ''} ${student.lastName || ''}`.trim() : 'Unknown Student'}</h3>
        <p className="text-muted text-xs mb-4">{student.email}</p>

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center gap-1 bg-blue-500/10 text-blue-500 px-2 py-1 rounded-md border border-blue-500/10">
            <User className="w-3 h-3" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Active</span>
          </div>
          <span className="text-[10px] text-muted">Joined {new Date(student.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentCard;
