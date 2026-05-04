'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTeachers, createTeacher } from '../api/teachersApi';
import { CreateTeacherPayload, Teacher } from '../types/teacher';

/** Ключ для кэширования запроса списка преподавателей */
const TEACHERS_QUERY_KEY = ['teachers'] as const;

/**
 * Хук для получения списка всех преподавателей.
 * Автоматически кэшируется и ре-фетчится через React Query.
 */
export const useTeachers = () => {
  return useQuery<Teacher[], Error>({
    queryKey: TEACHERS_QUERY_KEY,
    queryFn: fetchTeachers,
  });
};

/**
 * Хук-мутация для создания нового преподавателя.
 * При успехе автоматически инвалидирует кэш списка.
 */
export const useCreateTeacher = () => {
  const queryClient = useQueryClient();

  return useMutation<Teacher, Error, CreateTeacherPayload>({
    mutationFn: createTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEACHERS_QUERY_KEY });
    },
  });
};
