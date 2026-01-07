
export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  IT_TEAM = 'IT_TEAM'
}

export enum TokenStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export interface User {
  id: string;
  email: string;
  password?: string; // Added for simulated auth
  role: UserRole;
  name: string;
  avatar: string;
}

export interface ServiceToken {
  id: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  priority: Priority;
  status: TokenStatus;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  attachment?: string; // base64
}

export type DeviceMode = 'WEB' | 'DESKTOP' | 'MOBILE';
