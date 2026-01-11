
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, BarChart3, ClipboardCheck, GraduationCap, User, Home, Bot, Database, PlusCircle, BookOpen, AlertCircle, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import logo from '@/assets/solvy-white-logo-transparent.png';

const teacherMenuItems = [
  // { icon: FileText, label: 'Assignment Management', path: '/assignment-management' },
  { icon: Bot, label: 'Grading & Analysis', path: '/grading-analysis' },
  // { icon: Database, label: 'Data Bank', path: '/data-bank' },
];

const studentMenuItems = [
  { icon: BookOpen, label: 'Problem Solving', path: '/student-assignments' },
  { icon: AlertCircle, label: 'Wrong Answer Notes', path: '/wrong-answers' },
  { icon: TrendingUp, label: 'Learning Progress', path: '/learning-progress' },
];



interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, signup, logout, loading } = useAuth();
  const { toast } = useToast();
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [userTypeDialogOpen, setUserTypeDialogOpen] = useState(false);
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [userType, setUserType] = useState<'teacher' | 'student'>('teacher');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({
        title: "Input Error",
        description: "Please enter email and password.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await login(loginEmail, loginPassword, userType);

    if (error) {
      toast({
        title: "Login Failed",
        description: error,
        variant: "destructive",
      });
    } else {
      setLoginOpen(false);
      setLoginEmail('');
      setLoginPassword('');

      // 로그인 성공 후 Dashboard로 이동 (Dashboard에서 역할별 리디렉션 처리)
      navigate('/');

      toast({
        title: "Login Successful",
        description: "Welcome!",
      });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword) {
      toast({
        title: "Input Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await signup(signupName, signupEmail, signupPassword, userType);

    if (error) {
      toast({
        title: "Signup Failed",
        description: error,
        variant: "destructive",
      });
    } else {
      setSignupOpen(false);
      setSignupName('');
      setSignupEmail('');
      setSignupPassword('');
      toast({
        title: "Signup Successful",
        description: "Signup completed. Please log in.",
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    toast({
      title: "Logout",
      description: "You have been logged out.",
    });
    navigate('/welcome');
  };

  const handleMenuClick = (url: string) => {
    if (!isAuthenticated) {
      setLoginOpen(true);
      toast({
        title: "Login Required",
        description: "You need to log in to use this feature.",
        variant: "destructive",
      });
      return;
    }
    console.log('Navigating to:', url); // 디버깅용
    navigate(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Menu */}
      <header className="bg-gradient-warm border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to={user ? user.type === 'teacher' ? '/grading-analysis' : user.type === 'student' ? '/student-dashboard' : '/welcome' : "/welcome"} className="h-10 min-w-max">
              <img src={logo} alt="Logo" className='h-full' />
            </Link>

            {/* Top Menu Navigation - Conditionally show based on page type */}
            {isAuthenticated && location.pathname !== '/' && location.pathname !== '/welcome' && (
              <nav className="flex gap-8">
                {(() => {
                  const studentPages = ['/student-dashboard', '/student-assignments', '/wrong-answers', '/learning-progress'];
                  const teacherPages = ['/assignment-management', '/grading-analysis', '/data-bank'];


                  let menuItems: { icon: any; label: string; path: string; }[] = [];
                  if (studentPages.includes(location.pathname)) {
                    menuItems = studentMenuItems;
                  } else if (teacherPages.includes(location.pathname)) {
                    menuItems = teacherMenuItems;
                  }


                  return menuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => handleMenuClick(item.path)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${location.pathname === item.path
                        ? 'bg-white/90 text-warm-brown shadow-soft'
                        : 'text-white/90 hover:text-white hover:bg-white/20'
                        }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  ));
                })()}
              </nav>
            )}
          </div>

          {/* User Profile Icon and Auth Buttons */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-white font-medium">{user?.name}</span>
                <Button
                  onClick={() => navigate('/profile')}
                  className="bg-white text-warm-brown hover:bg-white/90"
                >
                  <User className="w-4 h-4 mr-2" />
                  My Profile
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="bg-white/10 text-white hover:bg-white/20 border-white/30"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <>
                {/* 사용자 타입 선택 Dialog */}
                <Dialog open={userTypeDialogOpen} onOpenChange={setUserTypeDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Please select user type</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setUserType('teacher');
                            setUserTypeDialogOpen(false);
                            if (isSignupMode) {
                              setSignupOpen(true);
                            } else {
                              setLoginOpen(true);
                            }
                          }}
                          className="h-20 flex flex-col gap-2"
                        >
                          <span className="text-2xl">👨‍🏫</span>
                          <span>Teacher</span>
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setUserType('student');
                            setUserTypeDialogOpen(false);
                            if (isSignupMode) {
                              setSignupOpen(true);
                            } else {
                              setLoginOpen(true);
                            }
                          }}
                          className="h-20 flex flex-col gap-2"
                        >
                          <span className="text-2xl">👨‍🎓</span>
                          <span>Student</span>
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* 회원가입 Dialog */}
                <Dialog open={signupOpen} onOpenChange={setSignupOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{userType === 'teacher' ? 'Teacher' : 'Student'} Signup</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <form onSubmit={(e) => handleSignup(e)} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="signup-name">Name</Label>
                          <Input
                            id="signup-name"
                            placeholder="Enter your name"
                            value={signupName}
                            onChange={(e) => setSignupName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="signup-email">Email</Label>
                          <Input
                            id="signup-email"
                            type="email"
                            placeholder="Enter your email"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="signup-password">Password</Label>
                          <Input
                            id="signup-password"
                            type="password"
                            placeholder="Enter your password"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                          />
                        </div>
                        <Button type="submit" className="w-full">Sign Up</Button>
                      </form>
                      <div className="text-center">
                        <Button
                          variant="link"
                          onClick={() => {
                            setSignupOpen(false);
                            setLoginOpen(true);
                          }}
                          className="text-sm"
                        >
                          Already have an account? Login
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* 로그인 Dialog */}
                <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{userType === 'teacher' ? 'Teacher' : 'Student'} Login</DialogTitle>
                    </DialogHeader>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleLogin(e);
                      }} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email</Label>
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="Enter your email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="login-password">Password</Label>
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="Enter your password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleLogin(e);
                            }
                          }}
                        />
                      </div>
                      <Button type="submit" className="w-full">Login</Button>
                      <div className="text-center">
                        <Button
                          variant="link"
                          onClick={() => {
                            setLoginOpen(false);
                            setSignupOpen(true);
                          }}
                          className="text-sm"
                        >
                          Don't have an account? Sign up
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>

                {/* 실제 버튼들 */}
                <Button
                  variant="outline"
                  className="text-white border-white/30 bg-white/10 hover:bg-white/20"
                  onClick={() => {
                    setIsSignupMode(true);
                    // setUserTypeDialogOpen(true);
                    // TEMP: Assume every logged in user is a teacher
                    setUserType('teacher');
                    setSignupOpen(true);
                  }}
                >
                  Sign Up
                </Button>
                <Button
                  className="bg-white text-warm-brown hover:bg-white/90"
                  onClick={() => {
                    setIsSignupMode(false);
                    // setUserTypeDialogOpen(true);
                    // TEMP: Assume every logged in user is a teacher
                    setUserType('teacher');
                    setLoginOpen(true);
                  }}
                >
                  Login
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
