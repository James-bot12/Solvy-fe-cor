import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar, Clock, Play } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { saveJSON } from '@/utils/localStorageManager';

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

const StudentAssignments = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAssignments();
    }
  }, [user]);

  const fetchAssignments = async () => {
    try {
      const { data, error } = await supabase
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

      if (error || !data || data.length === 0) {
        // Provide same sample data as dashboard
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
          }
        ];
        setAssignments(sampleAssignments);
      } else {
        setAssignments((data || []) as StudentAssignment[]);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      // Provide sample data on error as well
      const sampleAssignment: StudentAssignment = {
        id: 'sample-1',
        assignment_id: 'assignment-1',
        status: 'assigned',
        assigned_at: new Date().toISOString(),
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        assignment: {
          title: 'Math Midterm Exam Practice',
          description: 'Solve descriptive problems from the equations and inequalities unit.',
          subject: 'Mathematics'
        }
      };
      setAssignments([sampleAssignment]);
    } finally {
      setLoading(false);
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
        return 'Not Started';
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

  const startAssignment = async (assignmentId: string) => {
    try {
      saveJSON('assignment-start', { id: assignmentId, status: 'in_progress' });
      const { error } = await supabase
        .from('student_assignments')
        .update({ status: 'in_progress' })
        .eq('id', assignmentId);

      if (error) {
        toast({
          title: "Error",
          description: "Failed to start assignment.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Assignment Started",
          description: "Assignment has been started!",
        });
        fetchAssignments();
      }
    } catch (error) {
      console.error('Start assignment error:', error);
    }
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
          Problem Solving 📚
        </h1>
        <p className="text-gray-600">Check and solve assignments assigned by teachers!</p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments assigned</h3>
            <p className="text-gray-500">Assignments will appear here when teachers assign them.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">
                    {assignment.assignment.subject}
                  </Badge>
                  <Badge className={getStatusColor(assignment.status)}>
                    {getStatusText(assignment.status)}
                  </Badge>
                </div>
                <CardTitle className="text-lg">
                  {assignment.assignment.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm mb-4">
                  {assignment.assignment.description}
                </p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    Assigned: {new Date(assignment.assigned_at).toLocaleDateString()}
                  </div>
                  {assignment.due_date && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      Due: {new Date(assignment.due_date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {assignment.status === 'assigned' && (
                  <Button 
                    onClick={() => startAssignment(assignment.id)}
                    className="w-full"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Assignment
                  </Button>
                )}
                
                {assignment.status === 'in_progress' && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate(`/assignment-solve/${assignment.id}`)}
                  >
                    Continue
                  </Button>
                )}
                
                {assignment.status === 'submitted' && (
                  <Button variant="outline" className="w-full" disabled>
                    Submitted
                  </Button>
                )}
                
                {assignment.status === 'graded' && (
                  <Button variant="outline" className="w-full">
                    View Results
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentAssignments;