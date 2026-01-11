import { useState } from "react";
import { StepIndicator } from "@/components/ui/step-indicator";
import { TermsStep } from "./terms-step";
import { EmailVerificationStep } from "./email-verification-step";
import { InfoInputStep } from "./info-input-step";
import { SignupCompleteStep } from "./signup-complete-step";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { cp } from "fs";

export const SignupFlow = () => {
  const { login, signup, sendOTP, verifyEmail, resendOTP } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [termsState, setTermsState] = useState({
    allAgree: false,
    requiredTerms: { service: false },
    optionalTerms: { marketing: false }
  });
  const { toast } = useToast();
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [isResendingOTP, setIsResendingOTP] = useState(false);
  const navigate = useNavigate();

  const stepLabels = ["약관 동의", "이메일 인증", "정보 입력"];

  const handleTermsNext = (terms: typeof termsState) => {
    setTermsState(terms);
    setCurrentStep(2);
  };

  const handleSendOTP = async (email: string, name: string) => {
    setIsSendingOTP(true);
    try {
      const result = await sendOTP(email, name);
      console.log(result);
      if (result.success) {
        toast({
          title: "OTP 전송 완료",
          description: "이메일로 OTP가 전송되었습니다.",
        });
        setEmail(email);
        setUserName(name);
        return result;
      } else {
        toast({
          title: "OTP 전송 실패",
          description: result.error || "OTP 전송에 실패했습니다.",
          variant: "destructive",
        });
        return result ;
      }
    } catch (error) {
      toast({
        title: "OTP 전송 실패",
        description: "OTP 전송 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      return { success: false, error: "OTP 전송 중 오류가 발생했습니다." };
    } finally {
      setIsSendingOTP(false);
    }
  };

  const handleVerifyEmail = async (email: string, otp_code: string) => {
    setIsVerifyingEmail(true);
    try {
      const result = await verifyEmail(email, otp_code);
      console.log(result);
      if (result.success) {
        toast({
          title: "이메일 인증 완료",
          description: "이메일이 성공적으로 인증되었습니다.",
        });
        setEmail(email);
        setOtpCode(otp_code);
        return { success: true };
      } else {
        toast({
          title: "이메일 인증 실패",
          description: result.error || "이메일 인증에 실패했습니다.",
          variant: "destructive",
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      toast({
        title: "이메일 인증 실패",
        description: "이메일 인증 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      return { success: false, error: "이메일 인증 중 오류가 발생했습니다." };
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleResendOTP = async (email: string) => {
    setIsResendingOTP(true);
    try {
      const result = await resendOTP(email, 'email_verification');
      if (result.success) {
        toast({
          title: "OTP 재전송 완료",
          description: "이메일로 OTP가 재전송되었습니다.",
        });
        return { success: true };
      } else {
        toast({
          title: "OTP 재전송 실패",
          description: result.error || "OTP 재전송에 실패했습니다.",
          variant: "destructive",
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      toast({
        title: "OTP 재전송 실패",
        description: "OTP 재전송 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      return { success: false, error: "OTP 재전송 중 오류가 발생했습니다." };
    } finally {
      setIsResendingOTP(false);
    }
  };

  const handleEmailNext = async (email: string, otp_code: string) => {
    const result = await handleVerifyEmail(email, otp_code);
    console.log(result);
    if (result.success) {
      setCurrentStep(3);
    }
  };

  const handleEmailBack = () => {
    setCurrentStep(1);
  };

  const handleSignupComplete = async (data: { 
    email: string; 
    name: string; 
    password: string; 
    phone: string;
    school_id?: string;
  }) => {
    console.log("Signup data:", data);
    console.log("OTP Code for registration:", otpCode);

    setIsRegisterLoading(true);

    // Validasi required terms
    if (!termsState.requiredTerms.service) {
      toast({
        title: "필수 약관 동의 필요",
        description: "모든 필수 약관에 동의해주세요.",
        variant: "destructive",
      });
      setIsRegisterLoading(false);
      return;
    }

    // Validasi OTP code
    if (!otpCode) {
      toast({
        title: "OTP 필요",
        description: "이메일 인증을 먼저 완료해주세요.",
        variant: "destructive",
      });
      setIsRegisterLoading(false);
      return;
    }

    // Buat object signupData sesuai dengan SignupRequest interface
    const signupData = {
      email: data.email,
      password: data.password,
      name: data.name,
      phone: data.phone,
      role: 'teacher' as const,
      school_id: data.school_id || '',
      agree_terms: termsState.requiredTerms.service,
      agree_marketing: termsState.optionalTerms.marketing,
      otp_code: otpCode,
    };

    console.log("Sending registration data:", signupData);

    // ✅ FIXED: Panggil signup dengan 1 parameter object
    const result = await signup(signupData);
    
    if (result.success) {
      setUserName(data.name);
      setPassword(data.password);
      setPhone(data.phone);
      setCurrentStep(4);
      
      toast({
        title: "회원가입 성공",
        description: "계정이 성공적으로 생성되었습니다.",
      });
    } else {
      toast({
        title: "회원가입 실패",
        description: result.error || "회원가입에 실패했습니다.",
        variant: "destructive",
      });
    }

    setIsRegisterLoading(false);
  };

  const handleLogin = async () => {
    try {
      // ✅ FIXED: Panggil login dengan 2 parameter saja (email, password)
      const user = await login(email, password);
      
      toast({
        title: "로그인 성공",
        description: `${user.name}님, 환영합니다!`,
      });

      // Hanya teacher yang bisa login
      if (user.role === 'teacher') {
        navigate('/grading-analysis');
      } else {
        toast({
          title: "액세스 거부됨",
          description: "선생님 계정만 로그인할 수 있습니다.",
          variant: "destructive",
        });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.reload();
      }
    } catch (error: any) {
      toast({
        title: "로그인 실패",
        description: error.message || "이메일 또는 비밀번호가 올바르지 않습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emailver-background via-emailver-background to-secondary/20 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {currentStep < 4 && (
          <StepIndicator
            currentStep={currentStep}
            totalSteps={3}
            stepLabels={stepLabels}
          />
        )}

        {currentStep === 1 && <TermsStep onNext={handleTermsNext} termsState={termsState} />}
        
        {/* ✅ FIXED: Tambahkan semua props yang diperlukan */}
        {currentStep === 2 && (
          <EmailVerificationStep 
            onNext={handleEmailNext}
            onBack={handleEmailBack}
            onSendOTP={handleSendOTP}
            onResendOTP={handleResendOTP}
            isVerifyingEmail={isVerifyingEmail}
            isSendingOTP={isSendingOTP}
            isResendingOTP={isResendingOTP}
          />
        )}
        
        {currentStep === 3 && (
          <InfoInputStep 
            email={email} 
            onComplete={handleSignupComplete} 
            isRegisterLoading={isRegisterLoading} 
          />
        )}
        
        {/* ✅ FIXED: Tambahkan email dan password props */}
        {currentStep === 4 && (
          <SignupCompleteStep 
            name={userName} 
            onLogin={handleLogin} 
            email={email}
            password={password}
          />
        )}
      </div>
    </div>
  );
};