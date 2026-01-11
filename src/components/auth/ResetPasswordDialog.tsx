import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
}

export const ResetPasswordDialog: React.FC<ResetPasswordDialogProps> = ({
  open,
  onOpenChange,
  email: initialEmail,
}) => {
  const { toast } = useToast();
  const { resetPassword } = useAuth();
  
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!email || !otp || !newPassword || !confirmPassword) {
      toast({
        title: "입력 오류",
        description: "모든 필드를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "비밀번호 불일치",
        description: "새 비밀번호와 확인 비밀번호가 일치하지 않습니다.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword({
        email,
        otp_code: otp,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      toast({
        title: "비밀번호 재설정 성공",
        description: "새 비밀번호로 로그인해주세요.",
      });

      // Reset form and close dialog
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      onOpenChange(false);

    } catch (error: any) {
      toast({
        title: "재설정 실패",
        description: error.message || "비밀번호 재설정에 실패했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-welcome-background border-welcome-input">
        <DialogHeader>
          <DialogTitle className="text-welcome-foreground">새 비밀번호 설정</DialogTitle>
          <DialogDescription className="text-welcome-muted-foreground">
            이메일로 전송된 OTP와 새 비밀번호를 입력해주세요.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email" className="text-welcome-foreground">이메일</Label>
            <Input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="이메일을 입력하세요"
              className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="otp" className="text-welcome-foreground">OTP 코드</Label>
            <Input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6자리 OTP 코드를 입력하세요"
              className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
              maxLength={6}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password" className="text-welcome-foreground">새 비밀번호</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="새 비밀번호를 입력하세요"
              className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password" className="text-welcome-foreground">비밀번호 확인</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="비밀번호를 다시 입력하세요"
              className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
            />
          </div>
          <Button
            onClick={handleResetPassword}
            className="w-full rounded-xl bg-welcome-primary text-welcome-primary-foreground hover:bg-welcome-primary/90"
            disabled={isLoading}
          >
            {isLoading ? "처리 중..." : "비밀번호 재설정"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};