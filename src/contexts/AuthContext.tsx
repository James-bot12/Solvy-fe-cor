import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/axios';
import { 
  LoginRequest, 
  User, 
  LoginResponse, 
  AuthState, 
  SignupRequest, 
  SignupResponse,
  SendOTPRequest,
  SendOTPResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  ResendOTPRequest,
  ResendOTPResponse
} from '@/types/auth';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<User>;
  signup: (data: SignupRequest) => Promise<{ success: boolean; error?: string }>;
  sendOTP: (email: string, name: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail: (email: string, otp_code: string) => Promise<{ success: boolean; error?: string }>;
  resendOTP: (email: string, type: 'email_verification' | 'password_reset') => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (data: {
    email: string;
    otp_code: string;
    new_password: string;
    confirm_password: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const initializeAuth = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          const parsedUser = JSON.parse(user) as User;
          setAuthState({
            user: parsedUser,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email,
        password,
      });

      const { data } = response.data;
      
      // Validasi role - hanya teacher yang diizinkan
      if (data.user.role !== 'teacher') {
        throw new Error('Only teacher accounts are allowed to login');
      }
      
      // Simpan ke local storage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Update state
      setAuthState({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      
      return data.user;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error('Login failed');
      }
    }
  };

  const signup = async (data: SignupRequest): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log("Sending signup data:", data);
      const response = await api.post<SignupResponse>('/auth/register', data);

      console.log("Signup response:", response.data);

      if (response.data.success) {
        const { user, token } = response.data.data;
        
        // Simpan ke local storage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Update state
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.message || 'Signup failed' 
        };
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Signup failed' 
      };
    }
  };

  const sendOTP = async (email: string, name: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await api.post<SendOTPResponse>('/auth/send-otp', {
        email,
        name,
      });

  

      if (response.data.success) {
        console.log("Send OTP response data:", response.data);
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.message || 'Failed to send OTP' 
        };
      }
    } catch (error: any) {
      console.error("Send OTP error:", error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to send OTP' 
      };
    }
  };

  const verifyEmail = async (email: string, otp_code: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log("Verifying email:", email, "with OTP:", otp_code);
      const response = await api.post<VerifyEmailResponse>('/auth/verify-email', {
        email,
        otp_code,
      });

      console.log("Verify email response:", response.data);

      if (response.data.success) {
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.message || 'Email verification failed' 
        };
      }
    } catch (error: any) {
      console.error("Verify email error:", error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Email verification failed' 
      };
    }
  };

  const resendOTP = async (email: string, type: 'email_verification' | 'password_reset'): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log("Resending OTP to:", email, "type:", type);
      const response = await api.post<ResendOTPResponse>('/auth/resend-otp', {
        email,
        type,
      });

      console.log("Resend OTP response:", response.data);

      if (response.data.success) {
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.message || 'Failed to resend OTP' 
        };
      }
    } catch (error: any) {
      console.error("Resend OTP error:", error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to resend OTP' 
      };
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send reset password email');
    }
  };

  const resetPassword = async (data: {
    email: string;
    otp_code: string;
    new_password: string;
    confirm_password: string;
  }) => {
    try {
      const response = await api.post('/auth/reset-password', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to reset password');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
    
    window.location.href = '/welcome';
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        signup,
        sendOTP,
        verifyEmail,
        resendOTP,
        logout,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};