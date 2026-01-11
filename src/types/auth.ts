export interface User {
  id: number;
  supabase_id: string | null;
  email: string;
  name: string;
  phone: string;
  school_id: number | null;
  role: 'teacher' | 'student' | 'admin' | 'cs';
  agree_terms: boolean;
  agree_marketing: boolean;
  created_at: string;
  updated_at: string;
  email_verified: boolean;
  verified_at: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    expires_in: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'teacher' | 'student' | 'admin' | 'cs';
  school_id?: string;
  agree_terms: boolean;
  agree_marketing: boolean;
  otp_code: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface SendOTPRequest {
  email: string;
  name: string;
}

export interface SendOTPResponse {
  success: boolean;
  message: string;
  data: {
    email: string;
    expires_in: string;
  };
}

export interface VerifyEmailRequest {
  email: string;
  otp_code: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  data: {
    email: string;
    verified: boolean;
  };
}

export interface ResendOTPRequest {
  email: string;
  type: 'email_verification' | 'password_reset';
}

export interface ResendOTPResponse {
  success: boolean;
  message: string;
  data: {
    email: string;
    type: string;
    expires_in: string;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  data: {
    email: string;
    expires_in: string;
  };
}

export interface ResetPasswordRequest {
  email: string;
  otp_code: string;
  new_password: string;
  confirm_password: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  data: {
    email: string;
  };
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}