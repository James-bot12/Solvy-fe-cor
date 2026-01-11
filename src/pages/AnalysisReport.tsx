import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Download, Edit, Send, User, FileText, Printer, TrendingUp, Award, Target, BookOpen, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveJSON } from '@/utils/localStorageManager';

const AnalysisReport = () => {
  const { toast } = useToast();
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [reportText, setReportText] = useState('');
  const [learningRecommendations, setLearningRecommendations] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    grade: '',
    class: '',
    subject: ''
  });

  const assignments = [
    {
      id: '1',
      title: '수학 중간고사',
      grade: '중1',
      class: '1반',
      date: '2024-06-15',
      subject: '수학'
    },
    {
      id: '2',
      title: '국어 서술형 평가',
      grade: '고2',
      class: '3반',
      date: '2024-06-14',
      subject: '국어'
    },
    {
      id: '3',
      title: '과학 실험보고서',
      grade: '중3',
      class: '2반',
      date: '2024-06-13',
      subject: '과학'
    }
  ];

  const [students, setStudents] = useState(Array.from({ length: 30 }, (_, i) => ({
    id: (i + 1).toString().padStart(3, '0'),
    name: `학생${(i + 1).toString().padStart(3, '0')}`,
    score: Math.floor(Math.random() * 41) + 60,
  })));

  const sampleReport = `이번 과학 실험보고서에서 학생001은 전반적으로 우수한 성과를 보여주었습니다. 특히 유전자와 DNA의 관계에 대한 이해가 뛰어나며, 과학적 용어를 정확하게 사용하여 개념을 설명하는 능력이 돋보입니다. 학생은 실험 과정에서 체계적인 접근 방식을 보였으며, 관찰한 내용을 논리적으로 기술하였습니다. 염색체와 핵의 관계를 명확히 이해하고 있으며, 이를 바탕으로 유전 현상을 설명하는 데 성공했습니다. 또한 미토콘드리아와 리보솜 등 세포 소기관의 기능에 대해서도 기본적인 이해를 갖추고 있는 것으로 평가됩니다.`;

  const sampleLearningRecommendations = `추천 학습 내용:
• 세포막의 구조와 선택적 투과성에 대한 심화 학습
• 멘델의 유전 법칙과 현대 유전학의 연결점 탐구
• DNA 복제 및 전사, 번역 과정에 대한 분자생물학적 이해
• 유전자 발현 조절 메커니즘 학습

추천 학습 활동:
• 세포 모형 제작을 통한 세포 소기관 구조 이해
• 유전자 시뮬레이션 프로그램을 활용한 가상 실험
• 과학 저널 읽기를 통한 최신 연구 동향 파악`;

  const sampleModelAnswer = `[모범 답안]
유전자는 DNA로 구성되어 있으며, 염색체 내에 위치하여 생명체의 유전 정보를 담고 있습니다. 세포의 핵에서 유전 정보가 보관되며, 리보솜에서 단백질 합성이 일어납니다. 미토콘드리아는 세포의 에너지 공급원 역할을 하며, 세포막은 세포의 경계를 형성하여 물질의 출입을 조절합니다. 각 소기관은 고유한 기능을 가지고 있으면서도 서로 유기적으로 연결되어 세포의 생명 활동을 유지합니다.`;

  const handleAssignmentSelect = (assignmentId: string) => {
    setSelectedAssignment(assignmentId);
    setSelectedStudent(null);
    const assignment = assignments.find(a => a.id === assignmentId);
    if (assignment) {
      setStudentInfo(prev => ({
        ...prev,
        grade: assignment.grade,
        class: assignment.class,
        subject: assignment.subject
      }));
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudent(studentId);
    const student = students.find(s => s.id === studentId);
    if (student) {
      setStudentInfo(prev => ({
        ...prev,
        name: student.name
      }));
      setReportText(sampleReport);
      setLearningRecommendations(sampleLearningRecommendations);
      setModelAnswer(sampleModelAnswer);
    }
  };

  const handleDownloadPDF = () => {
    toast({
      title: "PDF 다운로드",
      description: "분석 보고서를 PDF로 다운로드합니다.",
    });
  };

  const handleSendReport = () => {
    // SAVE LOCAL STORAGE
    saveJSON('analysis-report_sent-report', {
      studentId: selectedStudent,
      assignmentId: selectedAssignment,
      reportText,
      learningRecommendations,
      modelAnswer
    });
    
    toast({
      title: "보고서 전송",
      description: "분석 보고서가 성공적으로 전송되었습니다.",
    });
  };

  const handlePrint = () => {
    toast({
      title: "인쇄",
      description: "분석 보고서를 인쇄합니다.",
    });
  };

  const handleSave = () => {
    // SAVE LOCAL STORAGE
    saveJSON('analysis-report_student-info', studentInfo);
    
    // Update students array with new name
    if (selectedStudent) {
      setStudents(prevStudents => 
        prevStudents.map(student => 
          student.id === selectedStudent 
            ? { ...student, name: studentInfo.name }
            : student
        )
      );
    }
    
    toast({
      title: "저장 완료",
      description: "학생정보가 성공적으로 저장되었습니다.",
    });
    setIsEditing(false);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
          <BarChart3 className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">분석 보고서</h1>
          <p className="text-gray-500">학생 역량 중심 분석 보고서를 생성하고 관리하세요</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignment and Student List */}
        <div className="lg:col-span-1">
          {/* Assignment List */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>과제 목록</CardTitle>
              <CardDescription>분석할 과제를 선택하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  onClick={() => handleAssignmentSelect(assignment.id)}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedAssignment === assignment.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                    <Badge variant="outline">{assignment.subject}</Badge>
                  </div>
                  <p className="text-sm text-gray-500">{assignment.grade} {assignment.class}</p>
                  <p className="text-xs text-gray-400">{assignment.date}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Student List */}
          {selectedAssignment && (
            <Card>
              <CardHeader>
                <CardTitle>학생 목록</CardTitle>
                <CardDescription>분석 보고서를 생성할 학생을 선택하세요</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                {students.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => handleStudentSelect(student.id)}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      selectedStudent === student.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium text-gray-900">{student.name}</h3>
                      <Badge variant="outline">{student.score}점</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Report Content */}
        <div className="lg:col-span-2">
          {selectedStudent ? (
            <div className="space-y-4">
              {/* Student Info Form */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      학생 정보
                    </CardTitle>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (isEditing) {
                          handleSave();
                        } else setIsEditing(true);
                      }}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {isEditing ? '저장' : '수정'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">학생 이름</Label>
                      <Input
                        id="name"
                        value={studentInfo.name}
                        onChange={(e) => setStudentInfo(prev => ({ ...prev, name: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="grade">학년</Label>
                      <Input
                        id="grade"
                        value={studentInfo.grade}
                        onChange={(e) => setStudentInfo(prev => ({ ...prev, grade: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="class">반</Label>
                      <Input
                        id="class"
                        value={studentInfo.class}
                        onChange={(e) => setStudentInfo(prev => ({ ...prev, class: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="subject">과목</Label>
                      <Input
                        id="subject"
                        value={studentInfo.subject}
                        onChange={(e) => setStudentInfo(prev => ({ ...prev, subject: e.target.value }))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Analysis Report */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      학습 분석 보고서
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={handlePrint}>
                        <Printer className="w-4 h-4 mr-2" />
                        인쇄
                      </Button>
                      <Button variant="outline" onClick={handleDownloadPDF}>
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </Button>
                      <Button onClick={handleSendReport}>
                        <Send className="w-4 h-4 mr-2" />
                        전송
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Report Header */}
                    <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-6 rounded-lg border border-orange-200">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-3">
                          <Award className="w-6 h-6 text-orange-600" />
                          <h2 className="text-xl font-bold text-gray-900">개별 학습 분석 보고서</h2>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="bg-white bg-opacity-70 p-3 rounded-lg">
                            <div className="font-medium text-gray-600">학년반</div>
                            <div className="text-lg font-bold text-gray-900">{studentInfo.grade} {studentInfo.class}</div>
                          </div>
                          <div className="bg-white bg-opacity-70 p-3 rounded-lg">
                            <div className="font-medium text-gray-600">과목</div>
                            <div className="text-lg font-bold text-gray-900">{studentInfo.subject}</div>
                          </div>
                          <div className="bg-white bg-opacity-70 p-3 rounded-lg">
                            <div className="font-medium text-gray-600">학생</div>
                            <div className="text-lg font-bold text-gray-900">{studentInfo.name}</div>
                          </div>
                          <div className="bg-white bg-opacity-70 p-3 rounded-lg">
                            <div className="font-medium text-gray-600">종합점수</div>
                            <div className="text-lg font-bold text-green-600">
                              {students.find(s => s.id === selectedStudent)?.score}점
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Performance Indicators */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="border-green-200 bg-green-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <TrendingUp className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-green-800">개념 이해도</div>
                              <div className="text-xl font-bold text-green-900">우수</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-blue-800">표현 능력</div>
                              <div className="text-xl font-bold text-blue-900">양호</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="border-purple-200 bg-purple-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <Target className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-purple-800">학습 태도</div>
                              <div className="text-xl font-bold text-purple-900">적극적</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Report Content */}
                    <div className="space-y-6">
                      <div className="border-l-4 border-orange-500 pl-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">종합 분석</h3>
                      </div>
                      <Textarea
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        rows={8}
                        className="text-sm leading-relaxed"
                        placeholder="AI 생성 분석 보고서가 여기에 표시됩니다..."
                      />

                      <div className="border-l-4 border-blue-500 pl-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <BookOpen className="w-5 h-5" />
                          추가 학습 추천
                        </h3>
                      </div>
                      <Textarea
                        value={learningRecommendations}
                        onChange={(e) => setLearningRecommendations(e.target.value)}
                        rows={6}
                        className="text-sm leading-relaxed"
                        placeholder="추천 학습 내용이 여기에 표시됩니다..."
                      />

                      <div className="border-l-4 border-green-500 pl-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5" />
                          모범 답안
                        </h3>
                      </div>
                      <Textarea
                        value={modelAnswer}
                        onChange={(e) => setModelAnswer(e.target.value)}
                        rows={4}
                        className="text-sm leading-relaxed bg-green-50"
                        placeholder="모범 답안이 여기에 표시됩니다..."
                      />
                      
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800">
                          💡 <strong>편집 팁:</strong> 위 텍스트 영역에서 보고서 내용을 직접 수정할 수 있습니다. 
                          수정된 내용은 PDF 다운로드 및 인쇄에 반영됩니다.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center text-gray-500">
                  <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">과제와 학생을 선택하세요</h3>
                  <p>왼쪽에서 과제를 선택한 후 학생을 선택하면 분석 보고서를 확인할 수 있습니다.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisReport;
