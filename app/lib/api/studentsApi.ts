import apiClient from './apiClient';
import { Student } from '../types/student';

export const fetchStudents = async (): Promise<Student[]> => {
  const { data } = await apiClient.get<Student[]>('/users/students');
  return data;
};
