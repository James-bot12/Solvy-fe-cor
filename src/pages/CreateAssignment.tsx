
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { validateFileUpload } from '@/utils/inputValidation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Upload, FileText, Plus, X, Users, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface Class {
  id: string;
  name: string;
  grade: number;
  school_name: string;
  total_students: number;
}

interface AssignmentFormData {
  title: string;
  description: string;
  subject: string;
  grade_level: number;
  class_id: string;
  due_date: Date | null;
  file: File | null;
}

export default function CreateAssignment() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<AssignmentFormData>({
    title: '',
    description: '',
    subject: '',
    grade_level: 1,
    class_id: '',
    due_date: null,
    file: null,
  });

  useEffect(() => {
    fetchClasses();
  }, [user]);

  const fetchClasses = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('classes')
        .select(`
          id,
          name,
          grade,
          school_name
        `)
        .eq('teacher_id', user.id);

      if (error) throw error;

      // 학생 수 별도 조회
      const classesWithCount = await Promise.all(
        (data || []).map(async (cls) => {
          const { count } = await supabase
            .from('class_students')
            .select('*', { count: 'exact', head: true })
            .eq('class_id', cls.id);

          return {
            id: cls.id,
            name: cls.name,
            grade: cls.grade,
            school_name: cls.school_name,
            total_students: count || 0
          };
        })
      );

      setClasses(classesWithCount);
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast({
        title: "클래스 로딩 실패",
        description: "클래스 정보를 불러오는데 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, file }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!formData.title || !formData.class_id) {
      toast({
        title: "입력 오류",
        description: "제목과 할당할 클래스를 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      let filePath = null;
      let fileName = null;

      // 파일 업로드
      if (formData.file) {
        const fileExt = formData.file.name.split('.').pop();
        const fileName_upload = `${Math.random()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('assignment-files')
          .upload(fileName_upload, formData.file);

        if (uploadError) throw uploadError;

        filePath = fileName_upload;
        fileName = formData.file.name;
      }

      // 과제 생성
      const { data: assignment, error: assignmentError } = await supabase
        .from('assignments')
        .insert({
          title: formData.title,
          description: formData.description,
          subject: formData.subject,
          grade_level: formData.grade_level,
          class_id: formData.class_id,
          created_by: user?.id,
          original_file_path: filePath,
          original_file_name: fileName,
        })
        .select()
        .single();

      if (assignmentError) throw assignmentError;

      // 해당 클래스의 모든 학생에게 과제 할당
      const selectedClass = classes.find(cls => cls.id === formData.class_id);
      if (selectedClass) {
        const { data: students, error: studentsError } = await supabase
          .from('class_students')
          .select('student_id')
          .eq('class_id', formData.class_id);

        if (studentsError) throw studentsError;

        if (students && students.length > 0) {
          const studentAssignments = students.map(student => ({
            assignment_id: assignment.id,
            student_id: student.student_id,
            due_date: formData.due_date?.toISOString(),
            status: 'assigned'
          }));

          const { error: assignError } = await supabase
            .from('student_assignments')
            .insert(studentAssignments);

          if (assignError) throw assignError;
        }
      }

      toast({
        title: "과제 생성 완료",
        description: `${selectedClass?.name}에 과제가 성공적으로 할당되었습니다.`,
      });

      // 폼 초기화
      setFormData({
        title: '',
        description: '',
        subject: '',
        grade_level: 1,
        class_id: '',
        due_date: null,
        file: null,
      });

      // 과제 관리 페이지로 이동
      navigate('/auto-grading');

    } catch (error) {
      console.error('Error creating assignment:', error);
      toast({
        title: "과제 생성 실패",
        description: "과제 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedClass = classes.find(cls => cls.id === formData.class_id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">과제 생성</h1>
          <p className="text-muted-foreground">새로운 과제를 생성하고 학생들에게 할당하세요</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 과제 생성 폼 */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>과제 정보</CardTitle>
              <CardDescription>과제의 기본 정보를 입력해주세요</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">과제 제목 *</Label>
                  <Input
                    id="title"
                    placeholder="과제 제목을 입력하세요"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">과제 설명</Label>
                  <Textarea
                    id="description"
                    placeholder="과제에 대한 자세한 설명을 입력하세요"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="subject">과목</Label>
                    <Select 
                      value={formData.subject} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, subject: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="과목을 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="korean">국어</SelectItem>
                        <SelectItem value="english">영어</SelectItem>
                        <SelectItem value="math">수학</SelectItem>
                        <SelectItem value="science">과학</SelectItem>
                        <SelectItem value="social">사회</SelectItem>
                        <SelectItem value="other">기타</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="grade">학년</Label>
                    <Select 
                      value={formData.grade_level.toString()} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, grade_level: parseInt(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map(grade => (
                          <SelectItem key={grade} value={grade.toString()}>
                            {grade}학년
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="class">할당할 클래스 *</Label>
                  <Select 
                    value={formData.class_id} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, class_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="클래스를 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map(cls => (
                        <SelectItem key={cls.id} value={cls.id}>
                          {cls.name} ({cls.grade}학년) - {cls.total_students}명
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>마감 기한</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.due_date ? (
                          format(formData.due_date, "PPP", { locale: ko })
                        ) : (
                          <span>마감 기한을 선택하세요</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.due_date || undefined}
                        onSelect={(date) => setFormData(prev => ({ ...prev, due_date: date || null }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">과제 파일</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="file"
                      type="file"
                      accept=".pdf,.doc,.docx,.hwp,.txt"
                      onChange={handleFileChange}
                      className="flex-1"
                    />
                    {formData.file && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {formData.file.name}
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                          className="ml-1"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    PDF, DOC, DOCX, HWP, TXT 파일을 업로드할 수 있습니다.
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      과제 생성 중...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      과제 생성
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* 미리보기 및 정보 */}
        <div className="space-y-6">
          {/* 선택된 클래스 정보 */}
          {selectedClass && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  선택된 클래스
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium">{selectedClass.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedClass.school_name}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>학년:</span>
                    <Badge variant="secondary">{selectedClass.grade}학년</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>학생 수:</span>
                    <Badge variant="outline">{selectedClass.total_students}명</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 과제 정보 미리보기 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                과제 미리보기
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">제목</p>
                  <p className="font-medium">{formData.title || '제목을 입력하세요'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">과목</p>
                  <p>{formData.subject || '과목을 선택하세요'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">학년</p>
                  <p>{formData.grade_level}학년</p>
                </div>
                {formData.due_date && (
                  <div>
                    <p className="text-sm text-muted-foreground">마감 기한</p>
                    <div className="flex items-center gap-1 text-sm">
                      <Clock className="h-3 w-3" />
                      {format(formData.due_date, "PPP", { locale: ko })}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 클래스 목록 */}
          <Card>
            <CardHeader>
              <CardTitle>내 클래스</CardTitle>
              <CardDescription>관리하고 있는 클래스 목록</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {classes.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    등록된 클래스가 없습니다.
                  </p>
                ) : (
                  classes.map(cls => (
                    <div 
                      key={cls.id} 
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        formData.class_id === cls.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, class_id: cls.id }))}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{cls.name}</p>
                          <p className="text-xs text-muted-foreground">{cls.grade}학년</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {cls.total_students}명
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
