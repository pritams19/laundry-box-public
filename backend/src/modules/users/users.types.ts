import { UserRole } from '../../shared/enums/user-role.enum';

// Safe user shape exposed to services/controllers and APIs.
export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  email?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

// Matches the DB row and must never be exposed outside repo/service.
export interface UserDB {
  id: string;
  username: string;
  name: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  email: string | null;
  phone_number: string | null;
  address: string | null;
  created_at: Date;
  updated_at: Date | null;
}

// Admin-only input used to create users.
export interface CreateUserInput {
  username: string;
  name: string;
  password: string;
  role: UserRole;
  email?: string;
  phoneNumber?: string;
  address?: string;
}

// For non-sensitive profile updates.
export interface UpdateUserProfileInput {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  isActive?: boolean;
}

// Password updates are intentionally isolated for security reasons.
export interface UpdateUserPasswordInput {
  currentPassword: string;
  newPassword: string;
}
