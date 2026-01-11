import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, ArrowLeft, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Question {
  id: string;
  question_number: number;
  question_text: string;
  context_text?: string;
  correct_answer?: string;
  explanation?: string;
}

const QuestionSolve = () => {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [answer, setAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Sample question data
  const question: Question = {
    id: questionId || 'q-1',
    question_number: 3,
    question_text: 'Solve the system of equations 2x + y = 7, x - y = 1 to find the values of x and y.',
    context_text: 'Given the system of linear equations below, find the solution.',
    correct_answer: 'x = 8/3, y = 5/3',
    explanation: 'To solve this system: From equation 2: x = y + 1. Substituting into equation 1: 2(y + 1) + y = 7, which gives 3y + 2 = 7, so y = 5/3. Then x = 5/3 + 1 = 8/3.'
  };

  const handleSubmit = () => {
    if (!answer.trim()) {
      toast({
        title: "Error",
        description: "Please enter your answer.",
        variant: "destructive"
      });
      return;
    }

    // Simple answer checking (in real app, this would be more sophisticated)
    const normalizedAnswer = answer.toLowerCase().replace(/\s/g, '');
    const normalizedCorrect = question.correct_answer?.toLowerCase().replace(/\s/g, '') || '';
    
    const correct = normalizedAnswer.includes('8/3') && normalizedAnswer.includes('5/3');
    
    setIsCorrect(correct);
    setIsSubmitted(true);
    
    toast({
      title: correct ? "Correct!" : "Incorrect",
      description: correct ? "Well done!" : "Please review the explanation.",
      variant: correct ? "default" : "destructive"
    });
  };

  const handleRetry = () => {
    setAnswer('');
    setIsSubmitted(false);
    setIsCorrect(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Question {question.question_number}</h1>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Question</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {question.context_text && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Context:</h4>
                <p className="text-gray-700">{question.context_text}</p>
              </div>
            )}
            
            <div>
              <p className="text-lg">{question.question_text}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Answer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter your answer here..."
              rows={6}
              disabled={isSubmitted}
            />
            
            {!isSubmitted ? (
              <Button onClick={handleSubmit} className="w-full">
                Submit Answer
              </Button>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg flex items-center gap-3 ${
                  isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                }`}>
                  {isCorrect ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                  <div>
                    <h4 className={`font-medium ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                      {isCorrect ? 'Correct Answer!' : 'Incorrect Answer'}
                    </h4>
                    <p className={`text-sm ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                      {isCorrect ? 'Great job! You got it right.' : 'Don\'t worry, review the explanation below.'}
                    </p>
                  </div>
                </div>

                {question.correct_answer && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Correct Answer:</h4>
                    <p className="text-blue-700">{question.correct_answer}</p>
                  </div>
                )}

                {question.explanation && (
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      Explanation:
                    </h4>
                    <p className="text-gray-700">{question.explanation}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={handleRetry} variant="outline" className="flex-1">
                    Try Again
                  </Button>
                  <Button onClick={() => navigate('/wrong-answers')} className="flex-1">
                    Back to Wrong Answers
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default QuestionSolve;