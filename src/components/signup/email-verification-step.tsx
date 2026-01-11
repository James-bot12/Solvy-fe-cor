import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Mail, Loader2 } from "lucide-react";

interface EmailVerificationStepProps {
  onNext: (email: string, otp_code: string) => void; // <- Update parameter
  onBack: () => void;
  onSendOTP: (email: string, name: string) => Promise<{ success: boolean; error?: string }>;
  onResendOTP: (email: string) => Promise<{ success: boolean; error?: string }>;
  isVerifyingEmail?: boolean;
  isSendingOTP?: boolean;
  isResendingOTP?: boolean;
}

export const EmailVerificationStep: React.FC<EmailVerificationStepProps> = ({
  onNext,
  onBack,
  onSendOTP,
  onResendOTP,
  isVerifyingEmail = false,
  isSendingOTP = false,
  isResendingOTP = false,
}) => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const handleSendOTP = async () => {
    if (!email || !name) {
      alert("이메일과 이름을 입력해주세요.");
      return;
    }

    const result = await onSendOTP(email, name);
    console.log(result);
    if (result.success) {
      setOtpSent(true);
      // Start 180 seconds countdown
      setCountdown(180);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      alert("이메일을 입력해주세요.");
      return;
    }

    await onResendOTP(email);
    // Reset countdown
    setCountdown(180);
  };

  const handleVerify = () => {
    if (!email || !otp) {
      alert("이메일과 OTP를 입력해주세요.");
      return;
    }

    onNext(email, otp); // <- Kirim 2 parameter
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 w-fit"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          뒤로
        </Button>
        <CardTitle className="text-2xl font-bold">이메일 인증</CardTitle>
        <CardDescription>
          가입을 위해 이메일 인증이 필요합니다
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">이름</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="홍길동"
            disabled={otpSent || isSendingOTP}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <div className="flex gap-2">
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              disabled={otpSent || isSendingOTP}
            />
            <Button
              onClick={handleSendOTP}
              disabled={otpSent || isSendingOTP || !email || !name}
            >
              {isSendingOTP ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Mail className="w-4 h-4 mr-2" />
              )}
              {otpSent ? "전송됨" : "인증번호 전송"}
            </Button>
          </div>
        </div>

        {otpSent && (
          <>
            <div className="space-y-2">
              <Label htmlFor="otp">인증번호</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6자리 인증번호"
                  maxLength={6}
                />
                <div className="text-sm text-red-500 font-medium">
                  {formatTime(countdown)}
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                이메일로 전송된 6자리 인증번호를 입력해주세요
              </div>
            </div>

            {countdown === 0 && (
              <Button
                variant="outline"
                onClick={handleResendOTP}
                disabled={isResendingOTP}
                className="w-full"
              >
                {isResendingOTP ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                인증번호 재전송
              </Button>
            )}

            <Button
              onClick={handleVerify}
              disabled={isVerifyingEmail || otp.length !== 6}
              className="w-full"
            >
              {isVerifyingEmail ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              인증 완료
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};