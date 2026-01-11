import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, RotateCcw, Lightbulb, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface WrongAnswer {
  id: string;
  assignment_id: string;
  question_number: number;
  answer_text: string;
  question_text: string | null;
  created_at: string;
  assignment: {
    title: string;
    subject: string;
  };
}
type Subject = 'Korean' | 'English' | 'Mathematics' | 'Science' | 'Social Studies';

const WrongAnswers = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [allWrongAnswers, setAllWrongAnswers] = useState<WrongAnswer[]>([]);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const toggleSelectedSubject = (subject: Subject) => {
    if (selectedSubject === subject) {
      setSelectedSubject(null);
    } else {
      setSelectedSubject(subject);
    }
  };

  useEffect(() => {
    if (selectedSubject) {
      setWrongAnswers(allWrongAnswers.filter((answer) => answer.assignment.subject === selectedSubject));
    } else {
      setWrongAnswers(allWrongAnswers);
    }
  }, [selectedSubject]);

  useEffect(() => {
    if (user) {
      fetchWrongAnswers();
    }
  }, [user]);

  const fetchWrongAnswers = async () => {
    try {
      // Temporarily fetch data from student_answers table
      // In reality, should filter only wrong answers from grading results
      const { data, error } = await supabase
        .from('student_answers')
        .select(`
          *,
          assignment:assignments (
            title,
            subject
          )
        `)
        .eq('student_code', user?.id)
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        // Provide sample wrong answer data
        const sampleWrongAnswer: WrongAnswer = {
          id: 'wrong-1',
          assignment_id: 'assignment-1',
          question_number: 3,
          answer_text: 'x = 5, y = 3',
          question_text: 'Solve the system of equations 2x + y = 7, x - y = 1 to find the values of x and y.',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Math Midterm Exam Practice',
            subject: 'Mathematics'
          }
        };

        const sampleWrongAnswers: WrongAnswer[] = [
          // MATH
          {
            id: 'wrong-1',
            assignment_id: 'assignment-1',
            question_number: 3,
            answer_text: 'x = 5, y = 3',
            question_text: 'Solve the system of equations 2x + y = 7, x - y = 1 to find the values of x and y.',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Math Midterm Exam Practice',
              subject: 'Mathematics'
            }
          },
          {
            id: 'wrong-2',
            assignment_id: 'assignment-1',
            question_number: 4,
            answer_text: 'Area = 18 cm²',
            question_text: 'Find the area of a triangle with base 6 cm and height 8 cm.',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Math Midterm Exam Practice',
              subject: 'Mathematics'
            }
          },
          {
            id: 'wrong-3',
            assignment_id: 'assignment-1',
            question_number: 5,
            answer_text: '12',
            question_text: 'What is the derivative of f(x) = 3x^2 + 2x + 1?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Math Midterm Exam Practice',
              subject: 'Mathematics'
            }
          },

          // ENGLISH
          {
            id: 'wrong-4',
            assignment_id: 'assignment-2',
            question_number: 1,
            answer_text: '"He go to school yesterday."',
            question_text: 'Correct the grammatical error in the sentence: "He go to school yesterday."',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'English Grammar Practice',
              subject: 'English'
            }
          },
          {
            id: 'wrong-5',
            assignment_id: 'assignment-2',
            question_number: 2,
            answer_text: '"To quickly running"',
            question_text: 'Choose the correct infinitive form of the verb in the sentence: "I want ___."',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'English Grammar Practice',
              subject: 'English'
            }
          },
          {
            id: 'wrong-6',
            assignment_id: 'assignment-2',
            question_number: 3,
            answer_text: '"Happyily"',
            question_text: 'What is the correct adverb form of "happy"?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'English Grammar Practice',
              subject: 'English'
            }
          },

          // KOREAN
          {
            id: 'wrong-7',
            assignment_id: 'assignment-3',
            question_number: 1,
            answer_text: '"봅니다"',
            question_text: 'Fill in the blank with the correct verb conjugation: 저는 책을 ___ (보다).',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Korean Language Practice',
              subject: 'Korean'
            }
          },
          {
            id: 'wrong-8',
            assignment_id: 'assignment-3',
            question_number: 2,
            answer_text: '"학교에 집에 갑니다"',
            question_text: 'Choose the grammatically correct sentence to mean "I go to school."',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Korean Language Practice',
              subject: 'Korean'
            }
          },

          // SCIENCE
          {
            id: 'wrong-9',
            assignment_id: 'assignment-4',
            question_number: 1,
            answer_text: '"Venus"',
            question_text: 'Which planet is known as the Red Planet?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Science Quiz',
              subject: 'Science'
            }
          },
          {
            id: 'wrong-10',
            assignment_id: 'assignment-4',
            question_number: 2,
            answer_text: '"Carbon dioxide gives us oxygen"',
            question_text: 'Explain the role of carbon dioxide in photosynthesis.',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Science Quiz',
              subject: 'Science'
            }
          },
          {
            id: 'wrong-11',
            assignment_id: 'assignment-4',
            question_number: 3,
            answer_text: '"Sound travels faster than light"',
            question_text: 'Which travels faster: sound or light?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Science Quiz',
              subject: 'Science'
            }
          },

          // SOCIAL STUDIES
          {
            id: 'wrong-12',
            assignment_id: 'assignment-5',
            question_number: 1,
            answer_text: '"1945"',
            question_text: 'In which year did the American Declaration of Independence take place?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Social Studies Review',
              subject: 'Social Studies'
            }
          },
          {
            id: 'wrong-13',
            assignment_id: 'assignment-5',
            question_number: 2,
            answer_text: '"The Pacific Ocean"',
            question_text: 'Which ocean is located between Africa and Australia?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Social Studies Review',
              subject: 'Social Studies'
            }
          },
          {
            id: 'wrong-14',
            assignment_id: 'assignment-5',
            question_number: 3,
            answer_text: '"Democracy means everyone agrees all the time"',
            question_text: 'What is democracy?',
            created_at: new Date().toISOString(),
            assignment: {
              title: 'Social Studies Review',
              subject: 'Social Studies'
            }
          }
        ];
        setAllWrongAnswers([...sampleWrongAnswers]);
        setWrongAnswers([...sampleWrongAnswers]);
      } else {
        setAllWrongAnswers((data || []) as WrongAnswer[]);
        setWrongAnswers((data || []) as WrongAnswer[]);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      const sampleWrongAnswers: WrongAnswer[] = [
        // MATH
        {
          id: 'wrong-1',
          assignment_id: 'assignment-1',
          question_number: 3,
          answer_text: 'x = 5, y = 3',
          question_text: 'Solve the system of equations 2x + y = 7, x - y = 1 to find the values of x and y.',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Math Midterm Exam Practice',
            subject: 'Mathematics'
          }
        },
        {
          id: 'wrong-2',
          assignment_id: 'assignment-1',
          question_number: 4,
          answer_text: 'Area = 18 cm²',
          question_text: 'Find the area of a triangle with base 6 cm and height 8 cm.',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Math Midterm Exam Practice',
            subject: 'Mathematics'
          }
        },
        {
          id: 'wrong-3',
          assignment_id: 'assignment-1',
          question_number: 5,
          answer_text: '12',
          question_text: 'What is the derivative of f(x) = 3x^2 + 2x + 1?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Math Midterm Exam Practice',
            subject: 'Mathematics'
          }
        },

        // ENGLISH
        {
          id: 'wrong-4',
          assignment_id: 'assignment-2',
          question_number: 1,
          answer_text: '"He go to school yesterday."',
          question_text: 'Correct the grammatical error in the sentence: "He go to school yesterday."',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'English Grammar Practice',
            subject: 'English'
          }
        },
        {
          id: 'wrong-5',
          assignment_id: 'assignment-2',
          question_number: 2,
          answer_text: '"To quickly running"',
          question_text: 'Choose the correct infinitive form of the verb in the sentence: "I want ___."',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'English Grammar Practice',
            subject: 'English'
          }
        },
        {
          id: 'wrong-6',
          assignment_id: 'assignment-2',
          question_number: 3,
          answer_text: '"Happyily"',
          question_text: 'What is the correct adverb form of "happy"?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'English Grammar Practice',
            subject: 'English'
          }
        },

        // KOREAN
        {
          id: 'wrong-7',
          assignment_id: 'assignment-3',
          question_number: 1,
          answer_text: '"봅니다"',
          question_text: 'Fill in the blank with the correct verb conjugation: 저는 책을 ___ (보다).',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Korean Language Practice',
            subject: 'Korean'
          }
        },
        {
          id: 'wrong-8',
          assignment_id: 'assignment-3',
          question_number: 2,
          answer_text: '"학교에 집에 갑니다"',
          question_text: 'Choose the grammatically correct sentence to mean "I go to school."',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Korean Language Practice',
            subject: 'Korean'
          }
        },

        // SCIENCE
        {
          id: 'wrong-9',
          assignment_id: 'assignment-4',
          question_number: 1,
          answer_text: '"Venus"',
          question_text: 'Which planet is known as the Red Planet?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Science Quiz',
            subject: 'Science'
          }
        },
        {
          id: 'wrong-10',
          assignment_id: 'assignment-4',
          question_number: 2,
          answer_text: '"Carbon dioxide gives us oxygen"',
          question_text: 'Explain the role of carbon dioxide in photosynthesis.',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Science Quiz',
            subject: 'Science'
          }
        },
        {
          id: 'wrong-11',
          assignment_id: 'assignment-4',
          question_number: 3,
          answer_text: '"Sound travels faster than light"',
          question_text: 'Which travels faster: sound or light?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Science Quiz',
            subject: 'Science'
          }
        },

        // SOCIAL STUDIES
        {
          id: 'wrong-12',
          assignment_id: 'assignment-5',
          question_number: 1,
          answer_text: '"1945"',
          question_text: 'In which year did the American Declaration of Independence take place?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Social Studies Review',
            subject: 'Social Studies'
          }
        },
        {
          id: 'wrong-13',
          assignment_id: 'assignment-5',
          question_number: 2,
          answer_text: '"The Pacific Ocean"',
          question_text: 'Which ocean is located between Africa and Australia?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Social Studies Review',
            subject: 'Social Studies'
          }
        },
        {
          id: 'wrong-14',
          assignment_id: 'assignment-5',
          question_number: 3,
          answer_text: '"Democracy means everyone agrees all the time"',
          question_text: 'What is democracy?',
          created_at: new Date().toISOString(),
          assignment: {
            title: 'Social Studies Review',
            subject: 'Social Studies'
          }
        }
      ];
      // Provide sample data on error as well
      const sampleWrongAnswer: WrongAnswer = {
        id: 'wrong-1',
        assignment_id: 'assignment-1',
        question_number: 3,
        answer_text: 'x = 5, y = 3',
        question_text: 'Solve the system of equations 2x + y = 7, x - y = 1 to find the values of x and y.',
        created_at: new Date().toISOString(),
        assignment: {
          title: 'Math Midterm Exam Practice',
          subject: 'Mathematics'
        }
      };
      setAllWrongAnswers([...sampleWrongAnswers]);
      setWrongAnswers([...sampleWrongAnswers]);
    } finally {
      setLoading(false);
    }
  };

  const retryQuestion = (questionId: string) => {
    navigate(`/question-solve/${questionId}`);
  };

  const getSimilarQuestions = (questionId: string) => {
    navigate(`/similar-questions/${questionId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Wrong Answer Notes ❌
        </h1>
        <p className="text-gray-600">Review wrong answers and get similar problem recommendations!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-2">
          <h3 className='text-lg font-semibold mb-2 text-center'>Select Subject</h3>
          <div className="flex flex-wrap md:flex-nowrap md:flex-col gap-3 justify-center items-center">
            <Button
              variant='outline' 
              className={`w-36 ${selectedSubject === 'Korean' ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white' : ''}`}
              onClick={() => toggleSelectedSubject('Korean')}
            >
              Korean
            </Button>
            <Button 
              variant='outline'
              className={`w-36 ${selectedSubject === 'English' ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white' : ''}`}
              onClick={() => toggleSelectedSubject('English')}
            >
              English
            </Button>
            <Button 
              variant='outline'
              className={`w-36 ${selectedSubject === 'Mathematics' ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white' : ''}`}
              onClick={() => toggleSelectedSubject('Mathematics')}
            >
              Mathematics
            </Button>
            <Button 
              variant='outline'
              className={`w-36 ${selectedSubject === 'Science' ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white' : ''}`}
              onClick={() => toggleSelectedSubject('Science')}
            >
              Science
            </Button>
            <Button 
              variant='outline'
              className={`w-36 ${selectedSubject === 'Social Studies' ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white' : ''}`}
              onClick={() => toggleSelectedSubject('Social Studies')}
            >
              Social Studies
            </Button>
          </div>
        </div>
        <div className="md:col-span-10 overflow-y-auto max-h-[60vh]">
          {wrongAnswers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <AlertCircle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No wrong answers</h3>
                <p className="text-gray-500">Perfect! You have no wrong answers. Keep up the good work!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {wrongAnswers.map((wrongAnswer) => (
                <Card key={wrongAnswer.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {wrongAnswer.assignment?.subject || 'General'}
                        </Badge>
                        <Badge variant="destructive">
                          Question {wrongAnswer.question_number}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(wrongAnswer.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <CardTitle className="text-lg">
                      {wrongAnswer.assignment?.title || 'No Title'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {wrongAnswer.question_text && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Question:</h4>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                            {wrongAnswer.question_text}
                          </p>
                        </div>
                      )}
          
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">My Answer:</h4>
                        <p className="text-gray-700 bg-red-50 p-3 rounded-lg border border-red-200">
                          {wrongAnswer.answer_text}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => retryQuestion(wrongAnswer.id)}
                          className="flex-1"
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Retry
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => getSimilarQuestions(wrongAnswer.id)}
                          className="flex-1"
                        >
                          <Lightbulb className="h-4 w-4 mr-2" />
                          Similar Questions
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WrongAnswers;