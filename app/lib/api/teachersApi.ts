import apiClient from './apiClient';
import { Teacher, CreateTeacherPayload } from '../types/teacher';

/**
 * API-функции для работы с преподавателями.
 * Используются как queryFn / mutationFn в React Query хуках.
 */

/** Получить список всех преподавателей */
export const fetchTeachers = async (): Promise<Teacher[]> => {
  const { data } = await apiClient.get<Teacher[]>('/teachers');
  return data;
};

/** Создать нового преподавателя */
export const createTeacher = async (payload: CreateTeacherPayload): Promise<Teacher> => {
  const { data } = await apiClient.post<Teacher>('/teachers', payload);
  return data;
};
