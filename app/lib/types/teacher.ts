/**
 * Типы для модели Teacher.
 * Структура соответствует Prisma-схеме и используется
 * как на фронте (React Query), так и при типизации ответов API.
 */

export interface Teacher {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  videoUrl: string | null;
  avatarUrl: string | null;
  hourlyRate: number;
  isOnline: boolean;
  isOffline: boolean;
  availability: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeacherPayload {
  name: string;
  specialty: string;
  bio: string;
  videoUrl?: string;
  avatarUrl?: string;
}
