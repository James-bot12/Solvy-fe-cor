import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, ArrowLeft, BookOpen, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SimilarQuestion {
  id: string;
  question_number: number;
  question_text: string;
  context_text?: string;
  correct_answer: string;
  explanation: string;
}

const SimilarQuestions = () => {
  const { originalQuestionId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '', '', '']);
  const [submitted, setSubmitted] = useState<boolean[]>([false, false, false, false, false]);
  const [results, setResults] = useState<(boolean | null)[]>([null, null, null, null, null]);

  // Sample similar questions with varied numbers
  const similarQuestions: SimilarQuestion[] = [
    {
      id: 'sq-1',
      question_number: 1,
      question_text: 'Solve the system of equations 3x + y = 10, x - y = 2 to find the values of x and y.',
      context_text: 'Given the system of linear equations below, find the solution.',
      correct_answer: 'x = 3, y = 1',
      explanation: 'From equation 2: x = y + 2. Substituting into equation 1: 3(y + 2) + y = 10, which gives 4y + 6 = 10, so y = 1. Then x = 1 + 2 = 3.'
    },
    {
      id: 'sq-2',
      question_number: 2,
      question_text: 'Solve the system of equations x + 2y = 8, 2x - y = 1 to find the values of x and y.',
      context_text: 'Given the system of linear equations below, find the solution.',
      correct_answer: 'x = 2, y = 3',
      explanation: 'From equation 2: y = 2x - 1. Substituting into equation 1: x + 2(2x - 1) = 8, which gives 5x - 2 = 8, so x = 2. Then y = 2(2) - 1 = 3.'
    },
    {
      id: 'sq-3',
      question_number: 3,
      question_text: 'Solve the system of equations 2x + 3y = 12, x - y = 1 to find the values of x and y.',
      context_text: 'Given the system of linear equations below, find the solution.',
      correct_answer: 'x = 3, y = 2',
      explanation: 'From equation 2: x = y + 1. Substituting into equation 1: 2(y + 1) + 3y = 12, which gives 5y + 2 = 12, so y = 2. Then x = 2 + 1 = 3.'
    },
    {
      id: 'sq-4',
      question_number: 4,
      question_text: 'Solve the system of equations 4x + y = 15, x + y = 6 to find the values of x and y.',
      context_text: 'Given the system of linear equations below, find the solution.',
      correct_answer: 'x = 3, y = 3',
      explanation: 'From equation 2: y = 6 - x. Substituting into equation 1: 4x + (6 - x) = 15, which gives 3x + 6 = 15, so x = 3. Then y = 6 - 3 = 3.'
    },
    {
      id: 'sq-5',
      question_number: 5,
      question_text: 'Solve the system of equations x + y = 5, 2x - y = 4 to find the values of x and y.',
      context_text: 'Given the system of linear equations below, find the solution.',
      correct_answer: 'x = 3, y = 2',
      explanation: 'From equation 1: y = 5 - x. Substituting into equation 2: 2x - (5 - x) = 4, which gives 3x - 5 = 4, so x = 3. Then y = 5 - 3 = 2.'
    }
  ];

  const currentQuestion = similarQuestions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];
  const isCurrentSubmitted = submitted[currentQuestionIndex];
  const currentResult = results[currentQuestionIndex];

  const handleAnswerChange = (value: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (!currentAnswer.trim()) {
      toast({
        title: "Error",
        description: "Please enter your answer.",
        variant: "destructive"
      });
      return;
    }

    // Simple answer checking
    const normalizedAnswer = currentAnswer.toLowerCase().replace(/\s/g, '');
    const normalizedCorrect = currentQuestion.correct_answer.toLowerCase().replace(/\s/g, '');
    
    // Check if answer contains the correct x and y values
    const correctValues = normalizedCorrect.match(/\d+/g) || [];
    const isCorrect = correctValues.every(val => normalizedAnswer.includes(val));
    
    const newSubmitted = [...submitted];
    const newResults = [...results];
    newSubmitted[currentQuestionIndex] = true;
    newResults[currentQuestionIndex] = isCorrect;
    
    setSubmitted(newSubmitted);
    setResults(newResults);
    
    toast({
      title: isCorrect ? "Correct!" : "Incorrect",
      description: isCorrect ? "Well done!" : "Please review the explanation.",
      variant: isCorrect ? "default" : "destructive"
    });
  };

  const handleRetry = () => {
    const newAnswers = [...answers];
    const newSubmitted = [...submitted];
    const newResults = [...results];
    
    newAnswers[currentQuestionIndex] = '';
    newSubmitted[currentQuestionIndex] = false;
    newResults[currentQuestionIndex] = null;
    
    setAnswers(newAnswers);
    setSubmitted(newSubmitted);
    setResults(newResults);
  };

  const handleNext = () => {
    if (currentQuestionIndex < similarQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const completedCount = submitted.filter(Boolean).length;
  const correctCount = results.filter(result => result === true).length;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Similar Questions Practice</h1>
          <div className="text-sm text-gray-600">
            Question {currentQuestionIndex + 1} of {similarQuestions.length}
          </div>
        </div>
        <div className="mt-2 text-sm text-gray-600">
          Progress: {completedCount}/{similarQuestions.length} completed • {correctCount} correct
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mb-6">
        <div className="flex gap-2">
          {similarQuestions.map((_, index) => (
            <div
              key={index}
              className={`flex-1 h-2 rounded-full ${
                index === currentQuestionIndex
                  ? 'bg-blue-500'
                  : submitted[index]
                  ? results[index]
                    ? 'bg-green-500'
                    : 'bg-red-500'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Question {currentQuestion.question_number}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentQuestion.context_text && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Context:</h4>
                <p className="text-gray-700">{currentQuestion.context_text}</p>
              </div>
            )}
            
            <div>
              <p className="text-lg">{currentQuestion.question_text}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Answer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Enter your answer here..."
              rows={6}
              disabled={isCurrentSubmitted}
            />
            
            {!isCurrentSubmitted ? (
              <Button onClick={handleSubmit} className="w-full">
                Submit Answer
              </Button>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg flex items-center gap-3 ${
                  currentResult ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                }`}>
                  {currentResult ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                  <div>
                    <h4 className={`font-medium ${currentResult ? 'text-green-800' : 'text-red-800'}`}>
                      {currentResult ? 'Correct Answer!' : 'Incorrect Answer'}
                    </h4>
                    <p className={`text-sm ${currentResult ? 'text-green-600' : 'text-red-600'}`}>
                      {currentResult ? 'Great job! You got it right.' : 'Don\'t worry, review the explanation below.'}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Correct Answer:</h4>
                  <p className="text-blue-700">{currentQuestion.correct_answer}</p>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Explanation:
                  </h4>
                  <p className="text-gray-700">{currentQuestion.explanation}</p>
                </div>

                <Button onClick={handleRetry} variant="outline" className="w-full">
                  Try This Question Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous Question
          </Button>
          
          {currentQuestionIndex < similarQuestions.length - 1 ? (
            <Button onClick={handleNext}>
              Next Question
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={() => navigate('/wrong-answers')}>
              Finish Practice
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimilarQuestions;