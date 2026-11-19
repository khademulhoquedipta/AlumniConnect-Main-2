import { Request } from 'express';
import { Role } from '../types/schema';

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export interface SocketData {
  user: AuthUserPayload;
}

export interface AuthResponseData {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    avatar?: string | null;
    bio?: string | null;
    company?: string | null;
    title?: string | null;
    tags?: string[];
    createdAt?: Date | string;
    updatedAt?: Date | string;
  };
  accessToken: string;
  refreshToken: string;
}
