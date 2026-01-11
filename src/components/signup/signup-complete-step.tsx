import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, LogIn, Mail } from "lucide-react";

interface SignupCompleteStepProps {
  name: string;
  email: string; // <- Tambahkan email prop
  password: string; // <- Tambahkan password prop
  onLogin: () => Promise<void> | void; // <- Update return type
}

export const SignupCompleteStep: React.FC<SignupCompleteStepProps> = ({
  name,
  email,
  password,
  onLogin,
}) => {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <CardTitle className="text-2xl font-bold">회원가입 완료!</CardTitle>
        <CardDescription className="text-lg">
          {name}님, SOLVY에 오신 것을 환영합니다
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4 text-gray-500" />
              <span className="font-medium">계정 정보</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">이름:</span>
                <span className="font-medium">{name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">이메일:</span>
                <span className="font-medium">{email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">계정 유형:</span>
                <span className="font-medium">선생님</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 text-center">
            계정이 성공적으로 생성되었습니다.
            <br />
            지금 바로 SOLVY의 다양한 기능을 사용해보세요!
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={onLogin}
            className="w-full"
          >
            <LogIn className="w-4 h-4 mr-2" />
            로그인하고 시작하기
          </Button>
          
          <p className="text-xs text-gray-500 text-center">
            * 로그인 후 선생님 대시보드로 이동합니다
          </p>
        </div>
      </CardContent>
    </Card>
  );
};