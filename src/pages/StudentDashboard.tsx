import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { BookOpen, Trophy, Calendar as CalendarIcon, TrendingUp, Star, Clock, CheckCircle, AlertTriangle, Target, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { AlertDialogPortal } from '@radix-ui/react-alert-dialog';

interface StudentProgress {
  id: string;
  total_assignments_completed: number;
  total_experience_points: number;
  current_level: number;
  weekly_study_hours: number;
  monthly_study_hours: number;
  last_activity_at: string;
}

interface StudentAssignment {
  id: string;
  assignment_id: string;
  status: 'assigned' | 'in_progress' | 'submitted' | 'graded';
  assigned_at: string;
  due_date: string | null;
  assignment: {
    title: string;
    description: string;
    subject: string;
  };
}

// Sample assignment data (including July 2025)
const sampleAssignments: StudentAssignment[] = [
  {
    id: '1',
    assignment_id: '1',
    status: 'assigned',
    assigned_at: '2025-07-20',
    due_date: '2025-07-30',
    assignment: {
      title: 'Math Midterm Exam Practice',
      description: 'Practice problems for Functions and Graphs unit',
      subject: 'Mathematics'
    }
  },
  {
    id: '2',
    assignment_id: '2',
    status: 'in_progress',
    assigned_at: '2025-07-15',
    due_date: '2025-07-28',
    assignment: {
      title: 'Korean Book Report',
      description: 'Read the assigned book and write a book report',
      subject: 'Korean'
    }
  },
  {
    id: '3',
    assignment_id: '3',
    status: 'graded',
    assigned_at: '2025-07-01',
    due_date: '2025-07-15',
    assignment: {
      title: 'English Grammar Review',
      description: 'Review present perfect tense and write examples',
      subject: 'English'
    }
  },
  {
    id: '4',
    assignment_id: '4',
    status: 'assigned',
    assigned_at: '2025-07-22',
    due_date: '2025-07-31',
    assignment: {
      title: 'Science Lab Report',
      description: 'Summarize oxygen properties experiment results',
      subject: 'Science'
    }
  },
  {
    id: '5',
    assignment_id: '5',
    status: 'submitted',
    assigned_at: '2025-07-18',
    due_date: '2025-07-29',
    assignment: {
      title: 'Social Studies Regional Survey Project',
      description: 'Research historical sites in our region',
      subject: 'Social Studies'
    }
  },
  {
    id: '6',
    assignment_id: '6',
    status: 'assigned',
    assigned_at: '2025-07-25',
    due_date: '2025-08-05',
    assignment: {
      title: 'Art Appreciation Essay',
      description: 'Analyze Renaissance period artworks',
      subject: 'Art'
    }
  },
  {
    id: '7',
    assignment_id: '7',
    status: 'graded',
    assigned_at: '2025-07-10',
    due_date: '2025-07-25',
    assignment: {
      title: 'Physical Education Exercise Plan',
      description: 'Create personal exercise plan and implementation strategy',
      subject: 'Physical Education'
    }
  },
  {
    id: '8',
    assignment_id: '8',
    status: 'assigned',
    assigned_at: '2025-07-25',
    due_date: '2025-08-28',
    assignment: {
      title: 'History Essay',
      description: 'Write an essay on a historical figure',
      subject: 'History'
    }
  },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const [selectedAssignments, setSelectedAssignments] = useState<StudentAssignment[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // Assignment priority for sorting
  const statusPriority: Record<string, number> = {
    assigned: 1,      // Not Started -> Top
    in_progress: 2,   // In Progress
    submitted: 2,     // Submitted same level as In Progress
    graded: 3         // Graded -> Bottom
  };

  const sortAssignments = (assignments: StudentAssignment[]) => {
    return [...assignments].sort((a, b) => {
      const statusDiff = statusPriority[a.status] - statusPriority[b.status];
      if (statusDiff !== 0) return statusDiff;

      // safely compare due dates (null last)
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
  };

  // Filter assignments for selected date
  const getAssignmentsForDate = (date: Date | undefined) => {
    if (!date) return [];
    const dateString = date.toISOString().split('T')[0];
    return assignments.filter(assignment => {
      if (!assignment.due_date) return false;
      const dueDate = new Date(assignment.due_date).toISOString().split('T')[0];
      return dueDate === dateString;
    });
  };

  // Create array of dates with assignments
  const getDatesWithAssignments = () => {
    const datesWithAssignments: Date[] = [];
    assignments.forEach(assignment => {
      if (assignment.due_date) {
        if (assignment.status !== 'graded' && assignment.status !== 'submitted') {
          datesWithAssignments.push(new Date(assignment.due_date));
        }
      }
    });
    return datesWithAssignments;
  };

  // Filter assignments for selected status
  const filterSelectedAssignments = (status: string) => {
    setSelectedAssignments(assignments.filter(assignment => assignment.status === status));
  };

  const isDueDatePassed = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    return due < today;
  };

  useEffect(() => {
    if (user) {
      fetchStudentData();
      // Set sample data
      setAssignments(sortAssignments(sampleAssignments));
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      // Fetch student progress information
      const { data: progressData, error: progressError } = await supabase
        .from('student_progress')
        .select('*')
        .eq('student_id', user?.id)
        .maybeSingle();

      if (progressError) {
        console.error('Progress fetch error:', progressError);
      } else {
        setProgress(progressData);
      }

      // Fetch assigned assignment information
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('student_assignments')
        .select(`
          *,
          assignment:assignments (
            title,
            description,
            subject
          )
        `)
        .eq('student_id', user?.id)
        .order('assigned_at', { ascending: false });

      if (assignmentsError) {
        console.error('Assignments fetch error:', assignmentsError);
      } else {
        setAssignments((assignmentsData || []) as StudentAssignment[]);
      }

      // Initialize if no progress data
      if (!progressData) {
        await createInitialProgress();
      }

    } catch (error) {
      console.error('Data fetch error:', error);
      toast({
        title: "Data Loading Failed",
        description: "Failed to load learning information.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createInitialProgress = async () => {
    try {
      const { data, error } = await supabase
        .from('student_progress')
        .insert({
          student_id: user?.id,
          total_assignments_completed: 0,
          total_experience_points: 0,
          current_level: 1,
          weekly_study_hours: 0,
          monthly_study_hours: 0
        })
        .select()
        .single();

      if (!error && data) {
        setProgress(data);
      }
    } catch (error) {
      console.error('Initial progress creation error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'assigned':
        return 'bg-blue-500';
      case 'in_progress':
        return 'bg-yellow-500';
      case 'submitted':
        return 'bg-purple-500';
      case 'graded':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'assigned':
        return 'Assigned';
      case 'in_progress':
        return 'In Progress';
      case 'submitted':
        return 'Submitted';
      case 'graded':
        return 'Graded';
      default:
        return status;
    }
  };

  const getLevelProgress = () => {
    if (!progress) return 0;
    const currentLevelExp = (progress.current_level - 1) * 100;
    const nextLevelExp = progress.current_level * 100;
    const currentProgress = progress.total_experience_points - currentLevelExp;
    return (currentProgress / 100) * 100;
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Hello, {user?.name}! 👋
          </h1>
          <p className="text-gray-600">Let's study hard today!</p>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 mb-6">
          {/* Assigned assignments list - emphasized (wider) */}
          <div className="lg:col-span-5">
            <Card className="shadow-lg border-2 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                  📚 My Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {assignments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No assignments assigned yet.</p>
                    <p className="text-sm">Assignments will appear here when teachers assign them.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="border rounded-lg p-4 hover:bg-blue-50 transition-colors border-l-4 border-l-blue-500"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-lg">
                              {assignment.assignment.title}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                              {assignment.assignment.description}
                            </p>
                            <div className="flex items-center gap-4 mt-3">
                              <Badge variant="outline" className="bg-blue-50">
                                {assignment.assignment.subject}
                              </Badge>
                               {assignment.due_date && (
                                 <div className="flex items-center gap-1 text-sm text-orange-600 font-medium">
                                    <CalendarIcon className="h-4 w-4" />
                                    {assignment.status !== "assigned"
                                      ? new Date(assignment.due_date).toLocaleDateString("ko-KR")
                                      : new Date(assignment.due_date).toLocaleString("ko-KR", {
                                          year: "numeric",
                                          month: "numeric",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          hour12: false,
                                        }
                                      )
                                    }
                                  </div>
                                )}
                            </div>
                          </div>
                          <Badge className={getStatusColor(assignment.status)}>
                            {getStatusText(assignment.status)}
                          </Badge>
                        </div>
                        {assignment.status === 'assigned' && (

                          <AlertDialog>
                            {isDueDatePassed(assignment.due_date) ? (
                              <>
                                <AlertDialogTrigger className='w-full'>
                                  <Button
                                    className="bg-red-600 hover:bg-red-700 mt-3 w-full"
                                    size="sm"
                                    >
                                    Start Assignment 🚀
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogPortal>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className='flex justify-between items-center'>
                                        <h2 className='font-bold text-xl'>Assignment's due date has passed!</h2>
                                        <AlertDialogCancel asChild className='border-none hover:cursor-pointer'>
                                          <i>
                                            <X className="h-6 w-6" />
                                          </i>
                                        </AlertDialogCancel>
                                      </AlertDialogTitle>
                                    </AlertDialogHeader>
                                    <AlertDialogDescription className="mb-5 text-[15px] leading-normal text-black">
                                      This assignment&apos;s submission deadline has passed. you can get disadvantages.
                                    </AlertDialogDescription>
                                    <AlertDialogFooter>
                                      <AlertDialogAction asChild>
                                        <Button
                                        className="bg-black hover:bg-black/80 mt-3 w-full py-6 text-lg"
                                          onClick={() => navigate(`/assignment-solve/${assignment.id}`)}
                                        >
                                          I understand.
                                        </Button>
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialogPortal>
                              </>
                            ) : (
                              <Button
                                className='bg-blue-600 hover:bg-blue-700 mt-3 w-full'
                                size="sm"
                                onClick={() => {
                                  navigate(`/assignment-solve/${assignment.id}`)
                                }}
                                >
                                Start Assignment 🚀
                              </Button>
                            )
                            }
                          </AlertDialog>
                        )}
                        {assignment.status === 'graded' && (
                          <Button
                            className='mt-3 w-full'
                            size="sm"
                            variant="outline"
                          >
                            View Feedback
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Learning calendar - emphasized (taller) */}
          <div className="lg:col-span-5">
            <Card className="shadow-lg border-2 border-green-200 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CalendarIcon className="h-5 w-5 text-green-600" />
                  📅 Study Calendar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <style>{`
                  .calendar-day-with-assignment {
                    position: relative;
                  }
                  .calendar-day-with-assignment::after {
                    content: '';
                    position: absolute;
                    bottom: 2px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 4px;
                    height: 4px;
                    background-color: #3b82f6;
                    border-radius: 50%;
                  }
                `}</style>

                {/* Responsive layout for calendar + assignments */}
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Calendar */}
                  <div className="min-w-[280px] flex-shrink-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      modifiers={{
                        hasAssignment: getDatesWithAssignments(),
                      }}
                      modifiersClassNames={{
                        hasAssignment: 'calendar-day-with-assignment',
                      }}
                      className="border rounded-lg [&_.rdp-month]:text-base [&_.rdp-day]:text-sm [&_.rdp-head_cell]:text-sm [&_.rdp-caption]:text-base"
                    />
                  </div>

                  {/* Assignments for selected date */}
                  <div className="flex-1 min-w-0">
                    {selectedDate && getAssignmentsForDate(selectedDate).length > 0 ? (
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400 max-h-80 overflow-y-auto">
                        <h4 className="font-medium text-green-800 mb-2">
                          {selectedDate.toLocaleDateString()} Assignments
                        </h4>
                        <div className="space-y-2">
                          {getAssignmentsForDate(selectedDate).map((assignment) => (
                            <div
                              key={assignment.id}
                              className="bg-white p-2 rounded border mb-2"
                            >
                              <div className="text-sm font-medium text-gray-900">
                                {assignment.assignment.title}
                              </div>
                              <div className="text-xs text-gray-600">
                                {assignment.assignment.subject}
                              </div>
                              <Badge
                                className={`${getStatusColor(
                                  assignment.status
                                )} text-white mt-1 text-xs`}
                              >
                                {getStatusText(assignment.status)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
                        No assignments on this day ✨
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weakness analysis and additional learning recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Weakness Analysis & Learning Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                  <h4 className="font-medium text-orange-800">📊 Analysis Results</h4>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-orange-700">Mathematics - Functions</span>
                      <span className="text-xs bg-orange-200 px-2 py-1 rounded">Weak</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-orange-700">Korean - Literature</span>
                      <span className="text-xs bg-yellow-200 px-2 py-1 rounded">Average</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">💡 Recommended Study Materials</h4>
                  <div className="space-y-2">
                    <div className="text-sm text-blue-700">
                      • Review basic concepts of functions
                    </div>
                    <div className="text-sm text-blue-700">
                      • Literature analysis practice problems
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    View Additional Study Materials
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning progress summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-500" />
                Learning Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div
                    className="text-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 hover:cursor-pointer active:bg-purple-200/80"
                    onClick={() => {
                      filterSelectedAssignments('graded');
                      setSelectedStatus('Completed');
                    }}
                  >
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {assignments.filter(a => a.status === 'graded').length}
                    </div>
                    <div className="text-sm text-purple-700">Completed Assignments</div>
                    <div className="text-xs text-purple-600 mt-1">
                      Out of {assignments.length} total
                    </div>
                  </div>
                
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="text-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 hover:cursor-pointer active:bg-blue-200/80"
                      onClick={() => {
                        filterSelectedAssignments('assigned');
                        setSelectedStatus('Pending');
                      }}
                    >
                      <div className="text-lg font-bold text-blue-600">
                        {assignments.filter(a => a.status === 'assigned').length}
                      </div>
                      <div className="text-xs text-blue-700">Pending</div>
                    </div>
                    <div
                      className="text-center p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 hover:cursor-pointer active:bg-yellow-200/60"
                      onClick={() => {
                        filterSelectedAssignments('in_progress');
                        setSelectedStatus('In Progress');
                      }}
                    >
                      <div className="text-lg font-bold text-yellow-600">
                        {assignments.filter(a => a.status === 'in_progress').length}
                      </div>
                      <div className="text-xs text-yellow-700">In Progress</div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => window.location.href = '/learning-progress'}
                  >
                    View Detailed Learning Progress 📈
                  </Button>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg max-h-72 overflow-y-auto">
                    <h2 className="text-lg font-semibold text-black"> {selectedStatus ? `${getStatusText(selectedStatus)} Assignments` : 'Assignments Progress'}</h2>
                    {selectedAssignments.length > 0 ? (
                      <div className="flex flex-col gap-2 mt-2">
                        {selectedAssignments.map((a, i) => (
                          <div className='bg-white p-2 rounded border' key={i}>
                            <div className="text-sm font-medium text-gray-900">
                                {a.assignment.title}
                            </div>
                            <div className="text-xs text-gray-600">
                                {a.assignment.subject}
                            </div>
                            <Badge className={`${getStatusColor(a.status)} text-white mt-2 text-xs`}>{getStatusText(a.status)}</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600">Select an assignment to view progress.</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;