import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Lock, User, Phone, School, Loader2 } from "lucide-react";
import api from "@/lib/axios";

interface SchoolOption {
  key: string;
  value: string;
}

interface SchoolsResponse {
  success: boolean;
  data: SchoolOption[];
}

interface InfoInputStepProps {
  email: string;
  onComplete: (data: {
    email: string;
    name: string;
    password: string;
    phone: string;
    school_id?: string;
  }) => void;
  isRegisterLoading?: boolean;
}

export const InfoInputStep: React.FC<InfoInputStepProps> = ({
  email,
  onComplete,
  isRegisterLoading = false,
}) => {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [isLoadingSchools, setIsLoadingSchools] = useState(false);
  const [schoolsError, setSchoolsError] = useState("");

  // Fetch schools from API
  useEffect(() => {
    const fetchSchools = async () => {
      setIsLoadingSchools(true);
      setSchoolsError("");

      try {
        // Coba dengan endpoint yang benar
        const response = await api.get<any>('/public/schools/active');



        if (!response?.data?.success) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }


        if (response?.data?.success) {
          setSchools(response.data.data);
        } else {
          setSchoolsError("학교 목록을 불러오는데 실패했습니다.");
        }
      } catch (error) {
        console.error("Failed to fetch schools:", error);
        setSchoolsError("학교 목록을 불러오는데 실패했습니다. 나중에 다시 시도해주세요.");
      } finally {
        setIsLoadingSchools(false);
      }
    };

    fetchSchools();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !password || !confirmPassword || !phone) {
      alert("모든 필수 정보를 입력해주세요.");
      return;
    }

    if (password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    if (password.length < 6) {
      alert("비밀번호는 최소 6자 이상이어야 합니다.");
      return;
    }

    // Convert "none" back to undefined
    const finalSchoolId = schoolId === "none" ? undefined : schoolId;

    onComplete({
      email,
      name,
      password,
      phone,
      school_id: finalSchoolId,
    });
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">정보 입력</CardTitle>
        <CardDescription>
          계정 정보를 입력해주세요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email-display">이메일</Label>
            <div className="flex items-center gap-2 p-2 border rounded-md bg-gray-50">
              <span className="text-sm">{email}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              인증된 이메일 주소입니다
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">이름 *</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="홍길동"
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">전화번호 *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010-1234-5678"
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="school-id">학교 선택 (선택사항)</Label>
            <div className="relative">
              <School className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
              <Select
                value={schoolId}
                onValueChange={setSchoolId}
                disabled={isLoadingSchools}
              >
                <SelectTrigger className="pl-10">
                  <SelectValue placeholder={
                    isLoadingSchools
                      ? "학교 목록 불러오는 중..."
                      : schoolsError
                        ? "학교 목록 불러오기 실패"
                        : "학교를 선택해주세요"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {/* Gunakan "none" sebagai value untuk opsi "선택 안함" */}
                  <SelectItem value="none">선택 안함</SelectItem>
                  {schools.map((school) => (
                    <SelectItem key={school.key} value={school.key}>
                      {school.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isLoadingSchools && (
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>학교 목록을 불러오는 중...</span>
                </div>
              )}

              {schoolsError && !isLoadingSchools && (
                <p className="mt-1 text-xs text-destructive">{schoolsError}</p>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              학교에 속한 경우에만 선택해주세요
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">비밀번호 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="최소 6자 이상"
                className="pl-10"
                minLength={6}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">비밀번호 확인 *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="비밀번호를 다시 입력해주세요"
                className="pl-10"
                minLength={6}
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isRegisterLoading}
            className="w-full"
          >
            {isRegisterLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                처리 중...
              </>
            ) : (
              "회원가입 완료"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};