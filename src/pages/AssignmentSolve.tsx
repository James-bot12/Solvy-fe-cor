import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Clock, Save, Send, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Rating } from '@smastrom/react-rating'
import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { saveJSON } from '@/utils/localStorageManager';


interface Question {
  id: string;
  question_number: number;
  question_text: string;
  question_type: 'multiple_choice' | 'essay';
  options?: string[];
  max_score: number;
}

interface StudentAnswer {
  question_id: string;
  answer_text: string;
}

interface AssignmentData {
  id: string;
  assignment_id: string;
  assignment: {
    title: string;
    description: string;
    subject: string;
  };
  due_date: string | null;
}

const AssignmentSolve = () => {
  const { assignmentId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [assignment, setAssignment] = useState<AssignmentData | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(0);
  const [positiveRemark, setPositiveRemark] = useState('');
  const [negativeRemark, setNegativeRemark] = useState('');
  const [suggestion, setSuggestion] = useState('');

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackErrors, setFeedbackErrors] = useState<{ [key: string]: string }>({});

  // 예시 문제 데이터
  const sampleQuestions: Question[] = [
    {
      id: 'q1',
      question_number: 1,
      question_text: '함수 f(x) = 2x + 3에서 f(5)의 값을 구하시오.',
      question_type: 'multiple_choice',
      options: ['10', '13', '15', '18'],
      max_score: 10
    },
    {
      id: 'q2',
      question_number: 2,
      question_text: '일차함수 y = ax + b가 점 (2, 7)과 점 (4, 11)을 지날 때, a와 b의 값을 구하는 과정을 서술하시오.',
      question_type: 'essay',
      max_score: 15
    },
    {
      id: 'q3',
      question_number: 3,
      question_text: '다음 중 일차함수가 아닌 것은?',
      question_type: 'multiple_choice',
      options: ['y = 3x + 2', 'y = -2x', 'y = x² + 1', 'y = 5'],
      max_score: 10
    },
    {
      id: 'q4',
      question_number: 4,
      question_text: '일차함수의 그래프가 x축, y축과 만나는 점의 의미를 설명하고, 실생활에서의 활용 예시를 들어 설명하시오.',
      question_type: 'essay',
      max_score: 20
    },
    {
      id: 'q5',
      question_number: 5,
      question_text: '기울기가 2이고 y절편이 -3인 일차함수의 식은?',
      question_type: 'multiple_choice',
      options: ['y = 2x - 3', 'y = -3x + 2', 'y = 2x + 3', 'y = 3x - 2'],
      max_score: 10
    }
  ];

  useEffect(() => {
    fetchAssignmentData();
  }, [assignmentId]);

  useEffect(() => {
    if (Object.keys(feedbackErrors).length > 0) {
      const newErrors = validateFeedbackForm({
        rating: rating,
        positive: positiveRemark,
        negative: negativeRemark,
        suggestion: suggestion,
      });
      setFeedbackErrors(newErrors);
    }
  }, [rating, positiveRemark, negativeRemark, suggestion]);

  const fetchAssignmentData = async () => {
    try {
      // 실제 데이터베이스에서 가져오는 로직 (현재는 예시 데이터 사용)
      const sampleAssignment: AssignmentData = {
        id: assignmentId || '2',
        assignment_id: '2',
        assignment: {
          title: '국어 독서감상문 작성',
          description: '지정된 도서를 읽고 감상문을 작성하세요',
          subject: '수학'  // 예시로 수학 문제로 변경
        },
        due_date: '2025-07-28'
      };
      
      setAssignment(sampleAssignment);
      setQuestions(sampleQuestions);
    } catch (error) {
      console.error('Assignment fetch error:', error);
      toast({
        title: "오류",
        description: "과제 정보를 불러오는데 실패했습니다.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const saveProgress = async () => {
    try {
      const currentQuestion = questions[currentQuestionIndex];
      const answer = answers[currentQuestion.id] || '';

      saveJSON('assignment-solve_saved-progress', { 
        assignment_id: assignment?.assignment_id,
        question_id: currentQuestion.id,
        question_number: currentQuestion.question_number,
        student_code: user?.id,
        student_name: user?.name || '학생',
        answer_text: answer,
        question_text: currentQuestion.question_text
      });
      
      // 답안을 데이터베이스에 저장하는 로직
      const { error } = await supabase
        .from('student_answers')
        .upsert({
          assignment_id: assignment?.assignment_id,
          question_id: currentQuestion.id,
          question_number: currentQuestion.question_number,
          student_code: user?.id,
          student_name: user?.name || '학생',
          answer_text: answer,
          question_text: currentQuestion.question_text
        });

      if (error) {
        console.error('Save error:', error);
      } else {
        toast({
          title: "저장 완료",
          description: "답안이 저장되었습니다.",
        });
      }
    } catch (error) {
      console.error('Save progress error:', error);
    }
  };

  const submitAssignment = async () => {
    setSubmitting(true);
    try {
      // 모든 답안을 데이터베이스에 저장
      for (const question of questions) {
        const answer = answers[question.id] || '';
        
        saveJSON('assignment-solve_submitted-answers', {
          assignment_id: assignment?.assignment_id,
          question_id: question.id,
          question_number: question.question_number,
          student_code: user?.id,
          student_name: user?.name || '학생',
          answer_text: answer,
          question_text: question.question_text
        })
        await supabase
          .from('student_answers')
          .upsert({
            assignment_id: assignment?.assignment_id,
            question_id: question.id,
            question_number: question.question_number,
            student_code: user?.id,
            student_name: user?.name || '학생',
            answer_text: answer,
            question_text: question.question_text
          });
      }

      // 과제 상태를 제출됨으로 변경
      await supabase
        .from('student_assignments')
        .update({ status: 'submitted' })
        .eq('id', assignmentId);
      
      // prompt feedback form
      setFeedbackOpen(true);
      
      // navigate('/student-assignments');
    } catch (error) {
      console.error('Submit error:', error);
      toast({
        title: "제출 실패",
        description: "과제 제출에 실패했습니다.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const validateFeedbackForm = (values: { rating: number; positive: string; negative: string; suggestion: string }) => {
    const newErrors: { [key: string]: string } = {};

    if (values.rating === 0) {
      newErrors.rating = "Please provide a rating.";
    }
    if (!values.positive.trim()) {
      newErrors.positiveRemark = "Please tell us what you liked.";
    }
    if (!values.negative.trim()) {
      newErrors.negativeRemark = "Please tell us what you didn't like.";
    }
    if (!values.suggestion.trim()) {
      newErrors.suggestion = "Please provide a suggestion for improvement.";
    }
    return newErrors;
  }

  const clearFeedbackInputs = () => {
    setPositiveRemark('');
    setNegativeRemark('');
    setSuggestion('');
    setRating(0);
    setFeedbackErrors({});
  }

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateFeedbackForm({
      rating: rating,
      positive: positiveRemark,
      negative: negativeRemark,
      suggestion: suggestion,
    });

    setFeedbackErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      console.log('Feedback submitted:', { positiveRemark, negativeRemark, suggestion, rating });

      saveJSON('assignment-solve-feedback', {
        assignment_id: assignment?.assignment_id,
        student_code: user?.id,
        student_name: user?.name || '학생',
        positive_remark: positiveRemark,
        negative_remark: negativeRemark,
        suggestion: suggestion,
        rating: rating,
      });
      
      setFeedbackOpen(false);
      clearFeedbackInputs();
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your valuable feedback!",
      });

      navigate('/student-assignments');
    }
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).filter(key => answers[key]?.trim()).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">문제를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!assignment || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-8">
            <p className="text-gray-600">과제를 찾을 수 없습니다.</p>
            <Button className="mt-4" onClick={() => navigate('/student-assignments')}>
              과제 목록으로 돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/student-assignments')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              과제 목록
            </Button>
            <Badge variant="outline">{assignment.assignment.subject}</Badge>
            {assignment.due_date && (
              <div className="flex items-center gap-1 text-sm text-orange-600">
                <Clock className="h-4 w-4" />
                마감: {new Date(assignment.due_date).toLocaleDateString()}
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {assignment.assignment.title}
          </h1>
          <p className="text-gray-600">{assignment.assignment.description}</p>
        </div>

        {/* 진행상황 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>문제 {currentQuestionIndex + 1} / {questions.length}</span>
              <span>답변 완료: {getAnsweredCount()} / {questions.length}</span>
            </div>
            <Progress value={progress} className="mb-3" />
            
            {/* 문제 네비게이션 */}
            <div className="flex flex-wrap gap-2">
              {questions.map((_, index) => (
                <Button
                  key={index}
                  variant={currentQuestionIndex === index ? "default" : "outline"}
                  size="sm"
                  className={`w-10 h-10 ${answers[questions[index].id]?.trim() ? 'ring-2 ring-green-500' : ''}`}
                  onClick={() => goToQuestion(index)}
                >
                  {index + 1}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 현재 문제 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>문제 {currentQuestion.question_number}</span>
              <Badge variant="secondary">{currentQuestion.max_score}점</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900 mb-6 text-lg leading-relaxed">
              {currentQuestion.question_text}
            </p>

            {currentQuestion.question_type === 'multiple_choice' ? (
              <RadioGroup
                value={answers[currentQuestion.id] || ''}
                onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
              >
                {currentQuestion.options?.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="flex-1 cursor-pointer text-base"
                    >
                      {index + 1}. {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            ) : (
              <div className="space-y-3">
                <Label htmlFor="essay-answer" className="text-base font-medium">
                  답안을 작성해주세요:
                </Label>
                <Textarea
                  id="essay-answer"
                  placeholder="여기에 답안을 작성하세요..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  className="min-h-40 text-base"
                />
                <p className="text-sm text-gray-500">
                  서술형 문제는 자세하고 논리적으로 작성해주세요.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 네비게이션 버튼 */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            이전 문제
          </Button>

          <div className="flex gap-3">
            <Button variant="outline" onClick={saveProgress}>
              <Save className="h-4 w-4 mr-2" />
              저장
            </Button>
            
            {currentQuestionIndex === questions.length - 1 ? (
              <Button 
                onClick={submitAssignment}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700"
              >
                <Send className="h-4 w-4 mr-2" />
                {submitting ? '제출 중...' : '과제 제출'}
              </Button>
            ) : (
              <Button onClick={nextQuestion}>
                다음 문제
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Feedback form */}
        <AlertDialog open={feedbackOpen}>
          <AlertDialogContent className='max-h-[90vh] overflow-y-auto p-5'>
            <form onSubmit={handleFeedbackSubmit}>
              <AlertDialogHeader className='mb-4'>
                <AlertDialogTitle className='text-xl'>Feedback Form</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <Label className='text-base' htmlFor='rating'>How would you rate your experience?</Label>
                  {/* STARS */}
                  <Rating
                    style={{ maxWidth: 200 }}
                    value={rating} onChange={setRating}
                    isRequired={true}
                  />
                  {feedbackErrors.rating && <p className="text-sm text-red-500">{feedbackErrors.rating}</p>}
                </div>
              
                <div className="flex flex-col gap-2">
                  <Label className='text-base' htmlFor='positive-remark'>What did you like about the assignment?</Label>
                  <Textarea
                    placeholder="Write your positive points here..."
                    value={positiveRemark}
                    onChange={(e) => setPositiveRemark(e.target.value)}
                    className="min-h-[100px] border-2"
                    id='positive-remark'
                  />
                  {feedbackErrors.positiveRemark && <p className="text-sm text-red-500 -mt-1">{feedbackErrors.positiveRemark}</p>}
                </div>
                <div className="flex flex-col gap-2">
                  <Label className='text-base' htmlFor='negative-remark'>What did you <span className='font-bold'>not</span> like about the assignment?</Label>
                  <Textarea
                    placeholder="Write your inconveniences here..."
                    value={negativeRemark}
                    onChange={(e) => setNegativeRemark(e.target.value)}
                    className="min-h-[100px] border-2"
                    id='negative-remark'
                  />
                  {feedbackErrors.negativeRemark && <p className="text-sm text-red-500 -mt-1">{feedbackErrors.negativeRemark}</p>}
                </div>
                <div className="flex flex-col gap-2">
                  <Label className='text-base' htmlFor='suggestion'>Any suggestions for improvement?</Label>
                  <Textarea
                    placeholder="Write your suggestions here..."
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    className="min-h-[100px] border-2"
                    id='suggestion'
                  />
                  {feedbackErrors.suggestion && <p className="text-sm text-red-500 -mt-1">{feedbackErrors.suggestion}</p>}
                </div>
              </div>
              <AlertDialogFooter>
                <Button type="submit" className='mt-4'>Submit</Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
          
        </AlertDialog>
    </div>
  );
};

export default AssignmentSolve;