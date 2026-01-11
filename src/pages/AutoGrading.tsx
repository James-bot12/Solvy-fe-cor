import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import StudentAnswerReview from '@/components/StudentAnswerReview';
import KeywordClassification from '@/components/KeywordClassification';
import GradingResultsDisplay from '@/components/GradingResultsDisplay';
import AssignmentCreateForm from '@/components/AssignmentCreateForm';
import AssignmentGrid from '@/components/AssignmentGrid';
import { useSampleData } from '@/hooks/useAutoGradingData';
import { gradingService } from '@/services/gradingService';

const AutoGrading = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { sampleAssignments } = useSampleData();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<'create' | 'review' | 'classify' | 'grade' | 'complete'>('create');
  const [studentAnswers, setStudentAnswers] = useState<any[]>([]);
  const [questionTexts, setQuestionTexts] = useState<string[]>([]);
  const [extractedKeywords, setExtractedKeywords] = useState<string[]>([]);
  const [finalKeywords, setFinalKeywords] = useState<string[]>([]);
  const [currentAssignment, setCurrentAssignment] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const response = await gradingService.getGradingSessions();

      const assignmentsWithStatus = response.data.map((assignment: any) => ({
        ...assignment,
        // Map API status to UI expected status if needed, or use directly
        // The API returns 'completed', UI might expect specific values, but let's assume 'completed' is handled
      }));

      setAssignments(assignmentsWithStatus);
    } catch (error) {
      console.error('Assignment load failed:', error);
      toast({
        title: "로드 실패",
        description: "과제 목록을 불러오지 못했습니다.",
        variant: "destructive"
      });
    }
  };



  const handleContinueAssignment = async (assignmentId: string | number) => {
    // Check if it's the sample assignment or a completed assignment from the API
    const assignment = assignments.find(a => a.id === assignmentId) || sampleAssignments.find(a => a.id === assignmentId);

    // For sample assignment 3 or completed assignment, navigate to detail
    if (assignmentId === '3' || assignmentId === 3 || (assignment && assignment.status === 'completed')) {
      navigate(`/grading/result/${assignmentId}`);
      return;
    }

    try {
      const { data: assignment, error } = await supabase
        .from('assignments')
        .select('*')
        .eq('id', assignmentId.toString())
        .single();

      if (error) {
        toast({
          title: "오류",
          description: "과제를 불러올 수 없습니다.",
          variant: "destructive"
        });
        return;
      }

      if (assignment) {
        setCurrentAssignment(assignment);

        const { data: answers, error: answersError } = await supabase
          .from('student_answers')
          .select('*')
          .eq('assignment_id', assignmentId.toString());

        if (!answersError && answers) {
          const transformedAnswers = transformStudentAnswers(answers);
          const questions = extractQuestionsFromAnswers(answers);

          setStudentAnswers(transformedAnswers);
          setQuestionTexts(questions);
          setCurrentStep('review');
        }
      }
    } catch (error) {
      console.error('과제 로드 오류:', error);
      toast({
        title: "오류",
        description: "과제를 불러오는 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  };

  const transformStudentAnswers = (rawAnswers: any[]) => {
    const studentMap = new Map();

    rawAnswers.forEach(answer => {
      const studentId = answer.student_code;
      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          id: studentId,
          name: answer.student_name || `학생${studentId.padStart(3, '0')}`,
          questions: {}
        });
      }

      const student = studentMap.get(studentId);
      student.questions[answer.question_number.toString()] = answer.answer_text;
    });

    return Array.from(studentMap.values());
  };

  const extractQuestionsFromAnswers = (answers: any[]) => {
    const questionNumbers = [...new Set(answers.map(a => a.question_number))].sort();
    return questionNumbers.map((_, index) => `${index + 1}번 문항`);
  };

  const handleAnswersReviewComplete = async () => {
    console.log('키워드 분류 진행 버튼 클릭됨');
    console.log('현재 currentStep:', currentStep);
    console.log('currentAssignment:', currentAssignment);

    try {
      // MVP를 위한 예시 키워드 데이터 사용
      const sampleKeywords = [
        '세포막', '핵', '미토콘드리아', '리보솜', 'DNA',
        '유전자', '염색체', '효소', '단백질', '대사',
        '호흡', '광합성', '유전', '돌연변이', '진화'
      ];

      console.log('키워드 설정:', sampleKeywords);
      setExtractedKeywords(sampleKeywords);
      console.log('currentStep을 classify로 변경');
      setCurrentStep('classify');

      toast({
        title: "키워드 추출 완료",
        description: "생물학 관련 키워드가 추출되었습니다. 이제 분류해주세요.",
      });
    } catch (error) {
      console.error('키워드 설정 실패:', error);
      toast({
        title: "오류",
        description: "키워드 설정에 실패했습니다.",
        variant: "destructive"
      });
    }
  };

  const handleKeywordClassificationComplete = async (groups: any[]) => {
    const allKeywords = groups.flatMap(group => group.keywords);
    setFinalKeywords(allKeywords);

    try {
      // MVP를 위한 예시 채점 결과 데이터 생성
      const sampleGradingResults = studentAnswers.map((student, index) => ({
        studentId: student.id,
        studentName: student.name,
        totalScore: 85 + (index * 5), // 85, 90, 95 등의 점수
        feedback: `${student.name}님의 답안은 전반적으로 우수합니다. 키워드 사용이 적절하고 개념 이해도가 높습니다.`,
        detailedScores: {
          '1': 28 + index * 2,
          '2': 29 + index * 2,
          '3': 28 + index * 1
        }
      }));

      setCurrentStep('grade');

      toast({
        title: "키워드 분류 완료",
        description: "자동 채점이 완료되었습니다. 결과를 확인하세요.",
      });
    } catch (error) {
      console.error('자동 채점 실패:', error);
      setCurrentStep('grade');
      toast({
        title: "채점 진행",
        description: "자동 채점을 진행합니다.",
      });
    }
  };

  const handleStudentAnswersUpdate = (answers: any[], questions: string[]) => {
    console.log('AutoGrading - 받은 데이터:', { answers, questions });
    console.log('handleStudentAnswersUpdate 호출됨, currentStep을 review로 변경');
    setStudentAnswers(answers);
    setQuestionTexts(questions);
    // 데이터가 업데이트되면 currentStep을 review로 변경
    setCurrentStep('review');
  };

  const handleFormProceed = () => {
    console.log('AssignmentCreateForm onProceed 호출됨');
    setShowCreateForm(false);
    // currentStep은 handleStudentAnswersUpdate에서 이미 review로 설정됨
    loadAssignments();
  };

  const handleUpdateAssignment = (assignmentId: string | number) => {
    navigate(`/assignment/update/${assignmentId}`);
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    try {
      const response = await gradingService.deleteGradingSession(assignmentId);
      if (response.success) {
        toast({
          title: "삭제 완료",
          description: "과제가 성공적으로 삭제되었습니다.",
        });
        loadAssignments();
      } else {
        toast({
          title: "실패",
          description: "과제를 삭제하지 못했습니다.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Delete assignment error:', error);
      toast({
        title: "오류",
        description: "과제 삭제 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  };

  // Step-based rendering
  console.log('AutoGrading 렌더링 - currentStep:', currentStep);
  console.log('extractedKeywords:', extractedKeywords);

  if (currentStep === 'review') {
    console.log('review 화면 렌더링');
    return (
      <div className="max-w-6xl mx-auto">
        <StudentAnswerReview
          answers={studentAnswers}
          questions={questionTexts}
          onAnswersUpdate={setStudentAnswers}
          onProceed={handleAnswersReviewComplete}
          onCancel={() => setCurrentStep('create')}
        />
      </div>
    );
  }

  if (currentStep === 'classify') {
    console.log('classify 화면 렌더링');
    return (
      <div className="max-w-6xl mx-auto">
        <KeywordClassification
          initialKeywords={extractedKeywords}
          onConfirm={handleKeywordClassificationComplete}
          onCancel={() => setCurrentStep('review')}
        />
      </div>
    );
  }

  if (currentStep === 'grade') {
    console.log('grade 화면 렌더링');
    return (
      <div className="max-w-7xl mx-auto">
        <GradingResultsDisplay
          keywords={finalKeywords}
          onCancel={() => setCurrentStep('classify')}
        />
      </div>
    );
  }

  // Main dashboard view
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">자동 채점</h1>
          <p className="text-gray-600 mt-1">과제를 생성하고 학생 답안을 업로드하여 Solvy AI 기반 자동 채점을 시작하세요</p>
        </div>
      </div>

      <AssignmentGrid
        assignments={assignments}
        sampleAssignments={sampleAssignments}
        onCreateNew={() => navigate('/assignment/create')}
        onContinueAssignment={handleContinueAssignment}
        onUpdateAssignment={handleUpdateAssignment}
        onDeleteAssignment={handleDeleteAssignment}
      />



      {showCreateForm && (
        <AssignmentCreateForm
          onStudentAnswersUpdate={handleStudentAnswersUpdate}
          onProceed={handleFormProceed}
          onCancel={() => setShowCreateForm(false)}
        />
      )}
    </div>
  );
};

export default AutoGrading;
