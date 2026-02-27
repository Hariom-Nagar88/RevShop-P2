export interface AuthResponse {
  token: string;
  expiresIn: number;
  role: 'BUYER' | 'SELLER';
  userId: number;
  name: string;
  email: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  mobile: string;
  businessName?: string;
  role: 'BUYER' | 'SELLER';
}

export interface LoginRequest {
  email: string;
  password: string;
}
