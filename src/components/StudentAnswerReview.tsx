
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import StudentAnswerHeader from './StudentAnswerHeader';
import FileAnalysisInfo from './FileAnalysisInfo';
import QuestionSelector from './QuestionSelector';
import QuestionDisplay from './QuestionDisplay';
import StudentAnswerList from './StudentAnswerList';
import { saveJSON } from '@/utils/localStorageManager';

interface StudentAnswer {
  id: string;
  name: string;
  questions: { [key: string]: string };
}

interface StudentAnswerReviewProps {
  answers: StudentAnswer[];
  questions?: string[];
  onAnswersUpdate: (answers: StudentAnswer[]) => void;
  onProceed: () => void;
  onCancel: () => void;
}

const StudentAnswerReview = ({ 
  answers, 
  questions = [], 
  onAnswersUpdate, 
  onProceed, 
  onCancel 
}: StudentAnswerReviewProps) => {
  const { toast } = useToast();
  const [localAnswers, setLocalAnswers] = useState<StudentAnswer[]>(answers);
  const [selectedQuestion, setSelectedQuestion] = useState<string>('1');
  const [maskingEnabled, setMaskingEnabled] = useState(false);
  const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null);

  const getQuestionNumbers = () => {
    // Generate question numbers based on actual parsed question count
    if (questions.length > 0) {
      return questions.map((_, index) => String(index + 1));
    }
    
    // Generate question numbers based on answer data if available
    if (answers.length > 0) {
      const firstStudent = answers[0];
      const questionKeys = Object.keys(firstStudent.questions || {});
      return questionKeys.sort((a, b) => parseInt(a) - parseInt(b));
    }
    
    // Return empty array as default
    return [];
  };

  const questionNumbers = getQuestionNumbers();

  useEffect(() => {
    console.log('StudentAnswerReview - Received data:', { 
      answers, 
      questions,
      questionNumbers 
    });
    
    setLocalAnswers(answers);
    if (questionNumbers.length > 0) {
      setSelectedQuestion(questionNumbers[0]);
    }

    // Find current assignment ID - most recent assignment
    loadCurrentAssignmentId();
  }, [answers, questions]);

  const loadCurrentAssignmentId = async () => {
    try {
      const { data, error } = await supabase
        .from('assignments')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.error('Assignment ID load error:', error);
        return;
      }

      if (data) {
        setCurrentAssignmentId(data.id);
        console.log('Current assignment ID:', data.id);
      }
    } catch (error) {
      console.error('Assignment ID load failed:', error);
    }
  };

  const getCurrentQuestionText = () => {
    const questionIndex = parseInt(selectedQuestion) - 1;
    if (questions[questionIndex]) {
      return questions[questionIndex];
    }
    return `${selectedQuestion}번 문항의 내용을 확인할 수 없습니다.`;
  };

  const saveAnswerToDatabase = async (studentId: string, questionNumber: string, newAnswer: string) => {
    if (!currentAssignmentId) {
      console.error('과제 ID 없이 저장할 수 없습니다.');
      return false;
    }

    try {
      const { error } = await supabase
        .from('student_answers')
        .update({ 
          answer_text: newAnswer 
        })
        .eq('assignment_id', currentAssignmentId)
        .eq('student_code', studentId)
        .eq('question_number', parseInt(questionNumber));

      if (error) {
        console.error('Answer save error:', error);
        return false;
      }

      console.log('Answer save success:', { studentId, questionNumber, newAnswer });
      return true;
    } catch (error) {
      console.error('Answer save failed:', error);
      return false;
    }
  };

  const handleAnswerUpdate = async (studentId: string, questionId: string, newAnswer: string) => {
    // Update local state
    const updatedAnswers = localAnswers.map(student => 
      student.id === studentId 
        ? { 
            ...student, 
            questions: { 
              ...student.questions, 
              [questionId]: newAnswer 
            }
          }
        : student
    );

    setLocalAnswers(updatedAnswers);
    onAnswersUpdate(updatedAnswers);

    // Save to local storage
    saveJSON('auto-grading_student-answers-review_on-update-answer', {
      answer_text: newAnswer
    })

    // Save to database
    const saveSuccess = await saveAnswerToDatabase(studentId, questionId, newAnswer);
    
    if (saveSuccess) {
      toast({
        title: "답안 수정 완료",
        description: "학생 답안이 성공적으로 수정 및 저장되었습니다.",
      });
    } else {
      toast({
        title: "저장 오류",
        description: "답안 수정은 완료되었으나 데이터베이스 저장에 실패했습니다.",
        variant: "destructive"
      });
    }
  };

  // Show loading state when no data
  if (questionNumbers.length === 0 && localAnswers.length === 0) {
    return (
      <div className="space-y-6">
      <div className="text-center py-8">
        <p className="text-gray-500">파일 분석 중...</p>
      </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StudentAnswerHeader 
        maskingEnabled={maskingEnabled}
        onMaskingToggle={setMaskingEnabled}
      />

      <FileAnalysisInfo 
        questionCount={questionNumbers.length}
        studentCount={localAnswers.length}
      />

      {questionNumbers.length > 0 && (
        <>
          <QuestionSelector 
            questionNumbers={questionNumbers}
            selectedQuestion={selectedQuestion}
            onQuestionSelect={setSelectedQuestion}
          />

          <QuestionDisplay 
            questionNumber={selectedQuestion}
            questionText={getCurrentQuestionText()}
          />

          <StudentAnswerList 
            students={localAnswers}
            selectedQuestion={selectedQuestion}
            maskingEnabled={maskingEnabled}
            onAnswerUpdate={handleAnswerUpdate}
          />
        </>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button onClick={onCancel} variant="outline">
          취소
        </Button>
        <Button 
          onClick={() => {
            console.log('StudentAnswerReview - 키워드 분류 진행 버튼 클릭됨');
            console.log('StudentAnswerReview - localAnswers.length:', localAnswers.length);
            onProceed();
          }} 
          className="bg-blue-600 hover:bg-blue-700"
          disabled={localAnswers.length === 0}
        >
          키워드 분류 진행
        </Button>
      </div>
    </div>
  );
};

export default StudentAnswerReview;
