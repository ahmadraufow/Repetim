export interface Student {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  avatarUrl: string | null;
  videoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
