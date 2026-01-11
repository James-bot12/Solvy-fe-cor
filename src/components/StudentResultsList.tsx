
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Search, Download, Sparkles, Save, Undo, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveJSON } from '@/utils/localStorageManager';

interface Student {
  id: string;
  name: string;
  score: number;
  status: 'graded' | 'pending';
  feedback?: string;
}

interface StudentResultsListProps {
  students: Student[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onViewFeedback: (studentId: string) => void;
  onDownloadPDF: (studentId: string) => void;
}

const StudentResultsList = ({ 
  students, 
  searchTerm, 
  onSearchChange, 
  onViewFeedback, 
  onDownloadPDF 
}: StudentResultsListProps) => {
  const { toast } = useToast();
  const [expandedStudents, setExpanded] = useState<Set<string>>(new Set());
  const [generatingFeedback, setGeneratingFeedback] = useState<Set<string>>(new Set());
  const [studentFeedbacks, setStudentFeedbacks] = useState<{ [key: string]: string }>({});
  const [originalFeedbacks, setOriginalFeedbacks] = useState<{ [key: string]: string }>({});
  const [hasGeneratedFeedback, setHasGeneratedFeedback] = useState<Set<string>>(new Set());
  const [bulkFeedbackRequirements, setBulkFeedbackRequirements] = useState('');
  const [isBulkGenerating, setIsBulkGenerating] = useState(false);

  const sampleModelAnswer = `[모범 답안]
유전자는 DNA로 구성되어 있으며, 염색체 안에 위치하여 생명체의 유전 정보를 담고 있습니다. 유전 정보는 세포의 핵에서 보관되며, 리보솜에서 단백질 합성이 일어납니다. 미토콘드리아는 세포의 에너지 공급원 역할을 하며, 세포막은 세포의 경계를 형성하여 물질의 출입을 조절합니다.`;

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStudentClick = (studentId: string) => {
    setExpanded(prev => {
      const newSet = new Set(prev);
      if (newSet.has(studentId)) {
        newSet.delete(studentId);
      } else {
        newSet.add(studentId);
      }
      return newSet;
    });
  };

  const handleGenerateAIFeedback = async (studentId: string) => {
    setGeneratingFeedback(prev => new Set([...prev, studentId]));
    
    setTimeout(() => {
      const aiFeedback = `이번 과학 과제에서 학생의 답안을 분석한 결과입니다. 전반적으로 우수한 이해도를 보여주고 있습니다. 유전자와 DNA에 대한 기본 개념 이해가 명확하며, 과학적 용어를 적절하게 사용하는 능력이 돋보입니다.
        학생은 유전 현상을 논리적 흐름으로 서술했고, 염색체와 핵의 관계를 잘 이해하고 있습니다. 또한 세포 소기관의 기능에 대해서도 기본적인 지식을 갖추고 있으며, 생물학적 사고력이 발달하고 있음을 보여줍니다.
        향후 학습을 위해, 세포막의 구조와 기능에 대한 심화 학습, 그리고 멘델의 유전 법칙과 현대 유전학의 연결점을 탐구하면 좋겠습니다. 현재 학습 수준을 바탕으로 더욱 심화된 탐구 활동을 통해 과학적 사고력을 더욱 발전시킬 수 있을 것입니다.
        ${sampleModelAnswer}`;
      
      setStudentFeedbacks(prev => ({
        ...prev,
        [studentId]: aiFeedback
      }));
      
      setHasGeneratedFeedback(prev => new Set([...prev, studentId]));
      
      setGeneratingFeedback(prev => {
        const newSet = new Set(prev);
        newSet.delete(studentId);
        return newSet;
      });
      
      toast({
        title: "AI 피드백 생성",
        description: "AI 피드백이 생성되었습니다.",
      });

      saveJSON('grading-results_ai-generated-feedback', {
        studentId,
        feedback: aiFeedback
      });
    }, 2000);
  };

  const handleBulkFeedbackGeneration = async () => {
    setIsBulkGenerating(true);
    const studentsWithoutFeedback = students.filter(student => !hasGeneratedFeedback.has(student.id));

    // LOCAL STORAGE SAVE FOR BULK FEEDBACK REQUIREMENTS
    const bulkFeedback_localStorage = []
    
    for (let i = 0; i < studentsWithoutFeedback.length; i++) {
      const student = studentsWithoutFeedback[i];
      setGeneratingFeedback(prev => new Set([...prev, student.id]));
      
      // 실제로는 각 학생에 대해 개별적으로 피드백을 생성
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const aiFeedback = `이번 과학 과제에서 ${student.name}의 답안 분석 결과입니다.
        ${bulkFeedbackRequirements ? `[반영된 요구사항]\n${bulkFeedbackRequirements}\n\n` : ''}
        전반적으로 학생은 ${student.score >= 80 ? '우수한' : student.score >= 60 ? '보통' : '개선이 필요한'} 이해도를 보여주고 있습니다. 유전자와 DNA에 대한 기본 개념 이해는 ${student.score >= 80 ? '명확하며' : '보통 수준이며'}, 과학적 용어 사용 능력은 ${student.score >= 70 ? '적절합니다' : '개선이 필요합니다'}.
        향후 학습을 위해, 더욱 심화된 탐구 활동을 통해 과학적 사고력을 발전시킬 수 있을 것입니다.
        ${sampleModelAnswer}`;
      
      setStudentFeedbacks(prev => ({
        ...prev,
        [student.id]: aiFeedback
      }));

      bulkFeedback_localStorage.push({
        studentId: student.id,
        feedback: aiFeedback
      });
      
      setHasGeneratedFeedback(prev => new Set([...prev, student.id]));
      
      setGeneratingFeedback(prev => {
        const newSet = new Set(prev);
        newSet.delete(student.id);
        return newSet;
      });
    }
    
    setIsBulkGenerating(false);
    toast({
      title: "대량 피드백 생성 완료",
      description: `${studentsWithoutFeedback.length}명의 학생에 대한 피드백이 생성되었습니다.`,
    });

    saveJSON('grading-results_bulk-feedback-generation', bulkFeedback_localStorage);
    console.log("studentFeedbacks", studentFeedbacks);
  };

  const handleSaveFeedback = (studentId: string) => {
    setOriginalFeedbacks(prev => ({
      ...prev,
      [studentId]: studentFeedbacks[studentId] || ''
    }));

    saveJSON('grading-results_saved-feedback', {
      studentId,
      feedback: studentFeedbacks[studentId]
    });
    
    toast({
      title: "피드백 저장",
      description: "피드백이 저장되었습니다.",
    });
  };

  const handleUndoFeedback = (studentId: string) => {
    setStudentFeedbacks(prev => ({
      ...prev,
      [studentId]: originalFeedbacks[studentId] || ''
    }));

    saveJSON('grading-results_saved-feedback', {
      studentId,
      feedback: originalFeedbacks[studentId]
    });
    
    toast({
      title: "피드백 복원",
      description: "피드백이 이전 버전으로 복원되었습니다.",
    });
  };

  const handleManualFeedbackChange = (studentId: string, value: string) => {
    setStudentFeedbacks(prev => ({
      ...prev,
      [studentId]: value
    }));
  };

  const handleViewLearningMaterials = (studentId: string) => {
    toast({
      title: "추가 학습자료",
      description: "학생을 위한 추가 학습자료를 확인합니다.",
    });
  };

  return (
    <div className="space-y-6">
      {/* 피드백 관리 섹션을 맨 위로 이동 */}
      <Card>
        <CardHeader>
          <CardTitle>피드백 관리</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              피드백 요구사항
            </label>
            <Textarea
              placeholder="모든 학생 피드백에 적용할 요구사항을 입력하세요..."
              value={bulkFeedbackRequirements}
              onChange={(e) => setBulkFeedbackRequirements(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <Button 
            onClick={handleBulkFeedbackGeneration} 
            className="w-full"
            disabled={isBulkGenerating}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {isBulkGenerating ? '피드백 생성 중...' : '대량 피드백 생성'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>개별 학생 결과</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="학생 이름으로 검색..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredStudents.map((student) => (
            <div key={student.id} className="space-y-3">
              {/* 학생 정보 카드 */}
              <div
                onClick={() => handleStudentClick(student.id)}
                className="p-4 border rounded-lg cursor-pointer transition-all hover:border-gray-300"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{student.name}</span>
                    <Badge variant={student.status === 'graded' ? 'default' : 'secondary'}>
                      {student.status === 'graded' ? '채점완료' : '대기중'}
                    </Badge>
                    {hasGeneratedFeedback.has(student.id) && (
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        피드백 완료
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-blue-600">{student.score}점</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadPDF(student.id);
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                </div>
              </div>

              {/* 확장된 피드백 영역 */}
              {expandedStudents.has(student.id) && (
                <div className="ml-4 p-4 bg-gray-50 rounded-lg border space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium">피드백 작성</h4>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveFeedback(student.id)}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          저장
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleGenerateAIFeedback(student.id)}
                          disabled={generatingFeedback.has(student.id)}
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          {hasGeneratedFeedback.has(student.id) ? 'AI 피드백 재생성' : 'AI 피드백 생성'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUndoFeedback(student.id)}
                        >
                          <Undo className="w-4 h-4 mr-2" />
                          복원
                        </Button>
                      </div>
                    </div>

                    {generatingFeedback.has(student.id) && (
                      <div className="flex items-center justify-center p-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3 text-gray-600">AI 피드백 생성 중...</span>
                      </div>
                    )}

                    {!generatingFeedback.has(student.id) && (
                      <Textarea
                        placeholder="학생을 위한 피드백을 작성하세요..."
                        value={studentFeedbacks[student.id] || ''}
                        onChange={(e) => handleManualFeedbackChange(student.id, e.target.value)}
                        className="min-h-[200px] bg-white"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {filteredStudents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              검색 결과가 없습니다.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentResultsList;
