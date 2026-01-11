import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { User as UserIcon, LogOut } from 'lucide-react';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { SubscriptionCard } from '@/components/profile/SubscriptionCard';
import { TokenUsageHistory } from '@/components/profile/TokenUsageHistory';
import { profileService, ProfileData, UsageLog } from '@/services/profileService';

const UserProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = React.useState<ProfileData | null>(null);
  const [usageLogs, setUsageLogs] = React.useState<UsageLog[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [profile, logs] = await Promise.all([
          profileService.getProfile(),
          profileService.getUsageLogs()
        ]);
        setProfileData(profile);
        setUsageLogs(logs);
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const getMemberTypeKorean = (type: string) => {
    switch (type) {
      case 'admin': return '관리자';
      case 'teacher': return '선생님';
      case 'student': return '학생';
      case 'cs': return '고객지원';
      default: return '사용자';
    }
  };

  const handleUpdateProfile = async (newName: string) => {
    try {
      await profileService.updateProfile(newName);
      // Refresh profile data
      const [profile] = await Promise.all([
        profileService.getProfile(),
      ]);
      setProfileData(profile);
    } catch (error) {
      console.error('Failed to update profile:', error);
      // Optionally handle error (toast, etc.)
    }
  };

  if (!user && !loading) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <UserIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">내 정보</h1>
            <p className="text-gray-500">계정 정보와 활동 현황을 확인하세요</p>
          </div>
        </div>
        <div className="flex items-center gap-3">

          <Button onClick={handleLogout} variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>
      </div>

      {/* User Info Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
          <div className="space-y-1">
            <CardTitle>계정 정보</CardTitle>
            <CardDescription>기본 회원 정보</CardDescription>
          </div>
          <EditProfileDialog currentName={profileData?.name || user?.name || ''} onSave={handleUpdateProfile} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">이름</label>
              <div className="flex items-center gap-2">
                <p className="text-lg font-semibold">{profileData?.name || user?.name}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">이메일</label>
              <p className="text-lg font-semibold">{profileData?.email || user?.email}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">회원 유형</label>
            <div className="mt-1">
              <Badge variant={
                (profileData?.role || user?.role) === 'admin' ? 'destructive' :
                  (profileData?.role || user?.role) === 'teacher' ? 'default' : 'secondary'
              } className="text-sm">
                {getMemberTypeKorean(profileData?.role || user?.role || 'user')}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <SubscriptionCard
        planName={profileData?.subscription_name || "Free Plan"}
        isActive={profileData?.subscription_active || false}
        expiryDate={profileData?.end_date?.split('T')[0] || "-"}
        currentTokens={profileData?.remaining_tokens || 0}
        maxTokens={5000} // Assuming max is still static or comes from elsewhere if not in API
      />

      <TokenUsageHistory history={usageLogs} />


    </div>
  );
};

export default UserProfile;