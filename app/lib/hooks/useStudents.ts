'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchStudents } from '../api/studentsApi';
import { Student } from '../types/student';

const STUDENTS_QUERY_KEY = ['students'] as const;

export const useStudents = () => {
  return useQuery<Student[], Error>({
    queryKey: STUDENTS_QUERY_KEY,
    queryFn: fetchStudents,
  });
};
