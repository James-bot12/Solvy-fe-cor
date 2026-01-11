import React, { useState } from 'react';
import { FileText, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import AssignmentList from '@/components/AssignmentList';
import StudentResultsList from '@/components/StudentResultsList';
import FeedbackDetail from '@/components/FeedbackDetail';
import GradingRubric from '@/components/GradingRubric';
import EmptyState from '@/components/EmptyState';

const GradingResults = () => {
  const { toast } = useToast();
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'results' | 'rubric'>('results');

  const assignments = [
    {
      id: '1',
      title: '수학 중간고사',
      grade: '중1',
      class: '1반',
      date: '2024-06-15',
      status: 'completed' as const,
      totalStudents: 28,
      avgScore: 78.5
    },
    {
      id: '2',
      title: '국어 서술형 평가',
      grade: '고2',
      class: '3반',
      date: '2024-06-14',
      status: 'in-progress' as const,
      totalStudents: 32,
      avgScore: 82.1
    },
    {
      id: '3',
      title: '과학 실험보고서',
      grade: '중3',
      class: '2반',
      date: '2024-06-13',
      status: 'completed' as const,
      totalStudents: 25,
      avgScore: 75.3
    }
  ];

  const students = [
    { id: '1', name: '학생001', score: 85, status: 'graded' as const, feedback: 'AI 피드백이 생성되었습니다.' },
    { id: '2', name: '학생002', score: 72, status: 'graded' as const, feedback: 'AI 피드백이 생성되었습니다.' },
    { id: '3', name: '학생003', score: 91, status: 'graded' as const, feedback: 'AI 피드백이 생성되었습니다.' },
    { id: '4', name: '학생004', score: 68, status: 'graded' as const, feedback: 'AI 피드백이 생성되었습니다.' },
    { id: '5', name: '학생005', score: 79, status: 'graded' as const, feedback: 'AI 피드백이 생성되었습니다.' }
  ];

  const sampleFeedback = `
[학생 응답 분석]
학생은 유전의 기본 개념을 이해하고 있으며, 유전자와 유전정보의 전달 과정에 대해 기본적인 지식을 보여주었습니다.

[강점]
• 유전자의 역할에 대한 이해가 명확함
• 과학적 용어를 적절히 사용함
• 논리적 흐름을 갖춘 서술

[개선점]
• 염색체와 DNA의 관계를 더 구체적으로 설명할 필요가 있음
• 예시를 들어 설명하면 더욱 완성도 높은 답안이 될 것

[추천 학습 방향]
• 유전의 분자적 기초에 대한 추가 학습
• 멘델의 법칙과 현대 유전학의 연결점 이해
  `;

  const selectedAssignmentData = assignments.find(a => a.id === selectedAssignment);
  const keywords = ['유전자', 'DNA', '염색체', '핵', '세포막', '리보솜', '미토콘드리아'];
  const keywordScores = {
    '유전자': 3,
    'DNA': 3,
    '염색체': 2,
    '핵': 2,
    '세포막': 1,
    '리보솜': 1,
    '미토콘드리아': 2
  };

  const handleViewFeedback = (studentId: string) => {
    setSelectedStudent(studentId);
    toast({
      title: "피드백 조회",
      description: "학생의 상세 피드백을 불러오고 있습니다.",
    });
  };

  const handleEditFeedback = () => {
    toast({
      title: "피드백 수정 모드",
      description: "피드백을 수정할 수 있습니다.",
    });
  };

  const handleDownloadPDF = (studentId: string) => {
    toast({
      title: "PDF 다운로드",
      description: "개별 피드백 보고서를 PDF로 다운로드합니다.",
    });
  };

  const handleViewLearningMaterials = () => {
    toast({
      title: "추가 학습자료",
      description: "학생들을 위한 추가 학습자료를 확인합니다.",
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">채점 결과</h1>
            <p className="text-gray-500">완료된 채점 결과를 확인하고 피드백을 관리하세요</p>
          </div>
        </div>
        <Button onClick={handleViewLearningMaterials}>
          <BookOpen className="w-4 h-4 mr-2" />
          추가 학습자료
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assignment List */}
        <div className="lg:col-span-1">
          <AssignmentList
            assignments={assignments}
            selectedAssignment={selectedAssignment}
            onSelectAssignment={setSelectedAssignment}
          />
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          {selectedAssignment ? (
            <div className="space-y-4">
              {/* Tab Navigation */}
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab('results')}
                  className={`px-4 py-2 font-medium ${
                    activeTab === 'results'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  학생별 결과
                </button>
                <button
                  onClick={() => setActiveTab('rubric')}
                  className={`px-4 py-2 font-medium ${
                    activeTab === 'rubric'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  채점 루브릭
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'results' && (
                <>
                  <StudentResultsList
                    students={students}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onViewFeedback={handleViewFeedback}
                    onDownloadPDF={handleDownloadPDF}
                  />

                  <FeedbackDetail
                    selectedStudent={selectedStudent}
                    feedback={sampleFeedback}
                    onEditFeedback={handleEditFeedback}
                  />
                </>
              )}

              {activeTab === 'rubric' && selectedAssignmentData && (
                <GradingRubric
                  assignmentTitle={selectedAssignmentData.title}
                  keywords={keywords}
                  keywordScores={keywordScores}
                />
              )}
            </div>
          ) : (
            <EmptyState
              title="과제를 선택하세요"
              description="왼쪽에서 과제를 선택하면 채점 결과를 확인할 수 있습니다."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default GradingResults;
