'use client';

import { motion } from 'framer-motion';
import { Users, Loader2, AlertTriangle } from 'lucide-react';
import { useStudents } from '../lib/hooks/useStudents';
import StudentCard from './StudentCard';

const StudentGrid = () => {
  const { data: students, isLoading, isError, error } = useStudents();

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted font-bold text-sm uppercase tracking-widest">
          Загрузка учеников…
        </p>
      </div>
    );
  }

  /* ── Error state ── */
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-foreground font-bold text-lg">Не удалось загрузить данные</p>
        <p className="text-muted text-sm max-w-md">
          {error?.message || 'Произошла ошибка при подключении к серверу. Попробуйте позже.'}
        </p>
      </div>
    );
  }

  /* ── Empty state ── */
  if (!students || students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <p className="text-foreground font-bold text-lg">Ученики пока не зарегистрированы</p>
        <p className="text-muted text-sm">Скоро здесь появятся новые пользователи.</p>
      </div>
    );
  }

  /* ── Grid ── */
  return (
    <section className="py-24">
      <div className="container">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-card px-5 py-2 rounded-full border border-border mb-6">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-primary text-xs font-black uppercase tracking-widest">
              Студенты
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
            Наши{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              ученики
            </span>
          </h2>
          <p className="text-muted font-medium text-lg max-w-2xl">
            Познакомьтесь с теми, кто уже обучается на нашей платформе.
          </p>
        </motion.div>

        {/* Responsive grid: 1 col mobile → 3 col desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {students.map((student, i) => (
            <StudentCard key={student.id} student={student} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StudentGrid;
