import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, FileText, Heart, Star, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ResetPasswordDialog } from '@/components/auth/ResetPasswordDialog';
import { User } from '@/types/auth';

const Welcome = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);

  // Di dalam Welcome.tsx, di handleLogin function:
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: "입력 오류",
        description: "이메일과 비밀번호를 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const user = await login(email, password);

      toast({
        title: "로그인 성공",
        description: `${user.name}님, 환영합니다!`,
      });

      // Hanya teacher yang bisa login
      if (user.role === 'teacher') {
        navigate('/grading-analysis');
      } else {
        // Jika role bukan teacher, tampilkan error dan logout
        toast({
          title: "액세스 거부됨",
          description: "선생님 계정만 로그인할 수 있습니다.",
          variant: "destructive",
        });

        // Logout karena role tidak sesuai
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.reload(); // Refresh halaman
      }

    } catch (error: any) {
      toast({
        title: "로그인 실패",
        description: error.message || "이메일 또는 비밀번호가 올바르지 않습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      toast({
        title: "입력 오류",
        description: "이메일을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      await forgotPassword(resetEmail);

      toast({
        title: "이메일 전송 완료",
        description: "비밀번호 재설정 OTP가 이메일로 전송되었습니다.",
      });

      setResetDialogOpen(false);
      setResetPasswordDialogOpen(true);
      setResetEmail('');

    } catch (error: any) {
      toast({
        title: "전송 실패",
        description: error.message || "이메일 전송에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-cream-yellow relative overflow-hidden">
      {/* Top Navigation */}
      <header className="p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/">
            <h1 className="text-xl font-bold text-warm-brown hover:text-warm-brown/80 transition-colors cursor-pointer">SOLVY</h1>
          </Link>
          <button className="p-2 hover:bg-muted-beige rounded-lg transition-colors">
            <Menu className="w-6 h-6 text-warm-brown" />
          </button>
        </div>
      </header>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 opacity-20">
        <Star className="w-6 h-6 text-welcome-primary animate-pulse" />
      </div>
      <div className="absolute top-20 right-10 opacity-20">
        <Heart className="w-6 h-6 text-welcome-primary animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      <div className="absolute bottom-20 left-10 opacity-20">
        <BookOpen className="w-6 h-6 text-welcome-primary animate-pulse" style={{ animationDelay: '2s' }} />
      </div>
      <div className="absolute bottom-20 right-10 opacity-20">
        <Star className="w-6 h-6 text-welcome-primary animate-pulse" style={{ animationDelay: '0.5s' }} />
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Main Content Section */}
        <div className="bg-gradient-to-r from-soft-beige via-light-beige to-muted-beige p-12 rounded-2xl mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Main Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-bold text-welcome-foreground leading-tight">
                  채점 부담을 줄이고
                  <br />
                  <span className="text-warm-brown">편리하게</span>
                </h2>
                <p className="text-lg text-welcome-muted-foreground">
                  solvy만의 특허 기술로 선생님의 업무 효율성을 향상시켜드립니다.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="w-full md:w-auto bg-soft-lime hover:bg-light-lime text-welcome-foreground border border-warm-brown/20 rounded-full px-8"
                  onClick={() => navigate('/sign-up')}
                >
                  무료로 시작하기
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full md:w-auto border-warm-brown/40 text-warm-brown hover:bg-warm-brown/10 rounded-full px-8"
                  onClick={() => navigate('/user-guide')}
                >
                  사용방법 보기
                </Button>
              </div>
            </div>

            {/* Right Side - Auth Card */}
            <div className="flex justify-center">
              <Card className="w-full max-w-md p-8 bg-white/95 backdrop-blur-sm border-2 border-warm-brown/20 shadow-lg rounded-2xl">
                <form onSubmit={handleLogin}>
                  <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-center text-welcome-foreground">로그인</h3>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email" className='text-welcome-foreground'>이메일</Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="이메일을 입력하세요"
                          className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password" className='text-welcome-foreground'>비밀번호</Label>
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="비밀번호를 입력하세요"
                          className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
                          disabled={isLoading}
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full rounded-xl bg-welcome-primary text-welcome-primary-foreground hover:bg-welcome-primary/90"
                        size="lg"
                        disabled={isLoading}
                      >
                        {isLoading ? "로그인 중..." : "로그인"}
                      </Button>

                      <div className="text-center pt-4">
                        <p className="text-sm text-welcome-muted-foreground mb-3">
                          계정이 없으신가요?
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1 rounded-xl border-welcome-input bg-welcome-background hover:bg-welcome-accent hover:text-welcome-accent-foreground"
                            onClick={() => navigate('/sign-up')}
                            type='button'
                            disabled={isLoading}
                          >
                            회원가입
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1 rounded-xl border-welcome-input bg-welcome-background hover:bg-welcome-accent hover:text-welcome-accent-foreground"
                            onClick={() => setResetDialogOpen(true)}
                            type='button'
                            disabled={isLoading}
                          >
                            비밀번호 재설정
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        </div>

        {/* Feature Cards Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 bg-muted-beige backdrop-blur-sm border-light-brown/20 shadow-sm rounded-2xl hover:shadow-md transition-all">
            <BookOpen className="w-8 h-8 text-warm-brown mb-3" />
            <h3 className="font-semibold text-welcome-foreground mb-2">스마트 채점</h3>
            <p className="text-sm text-welcome-muted-foreground">
              특허 기술로 서술형문제를 자동으로 채점합니다
            </p>
          </Card>

          <Card className="p-6 bg-soft-beige backdrop-blur-sm border-light-brown/20 shadow-sm rounded-2xl hover:shadow-md transition-all">
            <Clock className="w-8 h-8 text-warm-brown mb-3" />
            <h3 className="font-semibold text-welcome-foreground mb-2">시간 절약</h3>
            <p className="text-sm text-welcome-muted-foreground">
              채점 시간을 80% 단축하여 더 중요한 일에 집중하세요
            </p>
          </Card>

          <Card className="p-6 bg-light-beige backdrop-blur-sm border-light-brown/20 shadow-sm rounded-2xl hover:shadow-md transition-all">
            <FileText className="w-8 h-8 text-warm-brown mb-3" />
            <h3 className="font-semibold text-welcome-foreground mb-2">성적 분석</h3>
            <p className="text-sm text-welcome-muted-foreground">
              학생별 성적을 분석하여 피드백과 학습보고서를 AI가 자동으로 생성합니다
            </p>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 space-y-2">
          <p className="text-welcome-muted-foreground flex items-center justify-center gap-2">
            <Heart className="w-4 h-4 text-welcome-primary" />
            교육의 미래를 함께 만들어가는 SOLVY
            <Heart className="w-4 h-4 text-welcome-primary" />
          </p>
          <p className="text-welcome-muted-foreground text-sm">
            제작자 : 김준영 / bodysayit@snu.ac.kr
          </p>
        </div>
      </main>

      {/* Forgot Password Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="sm:max-w-md bg-welcome-background border-welcome-input">
          <DialogHeader>
            <DialogTitle className="text-welcome-foreground">비밀번호 재설정</DialogTitle>
            <DialogDescription className="text-welcome-muted-foreground">
              비밀번호 재설정 OTP를 받을 이메일 주소를 입력해주세요.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-welcome-foreground">이메일</Label>
              <Input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
                className="rounded-xl border-welcome-input bg-welcome-background ring-offset-welcome-background file:text-welcome-foreground placeholder:text-welcome-muted-foreground focus-visible:ring-welcome-ring"
              />
            </div>
            <Button
              onClick={handleForgotPassword}
              className="w-full rounded-xl bg-welcome-primary text-welcome-primary-foreground hover:bg-welcome-primary/90"
            >
              OTP 전송
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={resetPasswordDialogOpen}
        onOpenChange={setResetPasswordDialogOpen}
        email={resetEmail}
      />
    </div>
  );
};

export default Welcome;