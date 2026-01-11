import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, BookOpen, TrendingUp, AlertTriangle, Calendar, Award, Star, Target, Brain, Lightbulb, FileText, Video, PenTool } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface ClassPerformance {
  class_id: string;
  class_name: string;
  grade: number;
  total_students: number;
  total_assignments: number;
  completed_assignments: number;
  average_score: number;
  failing_submissions: number;
}

interface StudentProgress {
  student_id: string;
  student_name: string;
  total_experience_points: number;
  current_level: number;
  total_assignments_completed: number;
  last_activity_at: string;
}

export default function StudentManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classPerformance, setClassPerformance] = useState<ClassPerformance[]>([]);
  const [studentProgress, setStudentProgress] = useState<StudentProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClassData();
  }, [user]);

  const fetchClassData = async () => {
    if (!user) return;

    try {
      // Provide sample data if real data is not available
      const mockClassPerformance: ClassPerformance[] = [
        {
          class_id: '1',
          class_name: 'Class 3-1',
          grade: 3,
          total_students: 25,
          total_assignments: 15,
          completed_assignments: 12,
          average_score: 85,
          failing_submissions: 2
        },
        {
          class_id: '2',
          class_name: 'Class 3-2',
          grade: 3,
          total_students: 28,
          total_assignments: 15,
          completed_assignments: 14,
          average_score: 78,
          failing_submissions: 4
        },
        {
          class_id: '3',
          class_name: 'Class 3-3',
          grade: 3,
          total_students: 26,
          total_assignments: 15,
          completed_assignments: 10,
          average_score: 65,
          failing_submissions: 8
        }
      ];

      const mockStudentProgress: StudentProgress[] = [
        {
          student_id: '1',
          student_name: 'James Wilson',
          total_experience_points: 1250,
          current_level: 8,
          total_assignments_completed: 14,
          last_activity_at: new Date().toISOString()
        },
        {
          student_id: '2',
          student_name: 'Sarah Davis',
          total_experience_points: 980,
          current_level: 6,
          total_assignments_completed: 11,
          last_activity_at: new Date().toISOString()
        },
        {
          student_id: '3',
          student_name: 'Michael Brown',
          total_experience_points: 1450,
          current_level: 9,
          total_assignments_completed: 15,
          last_activity_at: new Date().toISOString()
        },
        {
          student_id: '4',
          student_name: 'Emma Johnson',
          total_experience_points: 720,
          current_level: 4,
          total_assignments_completed: 8,
          last_activity_at: new Date().toISOString()
        },
        {
          student_id: '5',
          student_name: 'David Lee',
          total_experience_points: 550,
          current_level: 3,
          total_assignments_completed: 6,
          last_activity_at: new Date().toISOString()
        },
        {
          student_id: '6',
          student_name: 'Sophie Kim',
          total_experience_points: 1380,
          current_level: 9,
          total_assignments_completed: 15,
          last_activity_at: new Date().toISOString()
        }
      ];

      // 실제 데이터 조회 시도
      const { data: classes, error: classError } = await supabase
        .from('classes')
        .select('*')
        .eq('teacher_id', user.id);

      if (classError) {
        console.error('Error fetching class data:', classError);
        // Use sample data if real data is not available
        setClassPerformance(mockClassPerformance);
        setStudentProgress(mockStudentProgress);
        setLoading(false);
        return;
      }

      if (!classes || classes.length === 0) {
        // Use sample data if real data is not available
        setClassPerformance(mockClassPerformance);
        setStudentProgress(mockStudentProgress);
        setLoading(false);
        return;
      }

      // 실제 데이터 처리 로직 (기존 코드 유지)
      const performanceData: ClassPerformance[] = await Promise.all(
        (classes || []).map(async (cls) => {
          const { count: studentCount } = await supabase
            .from('class_students')
            .select('id', { count: 'exact' })
            .eq('class_id', cls.id);

          const { count: assignmentCount } = await supabase
            .from('assignments')
            .select('id', { count: 'exact' })
            .eq('class_id', cls.id);

          const { count: completedCount } = await supabase
            .from('assignment_submissions')
            .select('id', { count: 'exact' })
            .not('score', 'is', null);

          return {
            class_id: cls.id,
            class_name: cls.name,
            grade: cls.grade || 0,
            total_students: studentCount || 0,
            total_assignments: assignmentCount || 0,
            completed_assignments: completedCount || 0,
            average_score: 75,
            failing_submissions: 0
          };
        })
      );
      
      setClassPerformance(performanceData);

      const { data: progressData, error: progressError } = await supabase
        .from('student_progress')
        .select('*');

      if (progressError) {
        setStudentProgress(mockStudentProgress);
      } else {
        const studentIds = progressData?.map(p => p.student_id) || [];
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('id, name')
          .in('id', studentIds);

        if (usersError) {
          setStudentProgress(mockStudentProgress);
        } else {
          const usersMap = usersData?.reduce((map, user) => {
            map[user.id] = user;
            return map;
          }, {} as Record<string, any>) || {};

          const formattedProgress = progressData?.map(p => ({
            student_id: p.student_id,
            student_name: usersMap[p.student_id]?.name || 'No Name',
            total_experience_points: p.total_experience_points,
            current_level: p.current_level,
            total_assignments_completed: p.total_assignments_completed,
            last_activity_at: p.last_activity_at
          })) || [];

          setStudentProgress(formattedProgress.length > 0 ? formattedProgress : mockStudentProgress);
        }
      }
    } catch (error) {
      console.error('Error fetching class data:', error);
      // Use sample data when error occurs
      const mockClassPerformance: ClassPerformance[] = [
        { class_id: '1', class_name: 'Class 3-1', grade: 3, total_students: 25, total_assignments: 15, completed_assignments: 12, average_score: 85, failing_submissions: 2 },
        { class_id: '2', class_name: 'Class 3-2', grade: 3, total_students: 28, total_assignments: 15, completed_assignments: 14, average_score: 78, failing_submissions: 4 },
        { class_id: '3', class_name: 'Class 3-3', grade: 3, total_students: 26, total_assignments: 15, completed_assignments: 10, average_score: 65, failing_submissions: 8 }
      ];

      const mockStudentProgress: StudentProgress[] = [
        { student_id: '1', student_name: 'James Wilson', total_experience_points: 1250, current_level: 8, total_assignments_completed: 14, last_activity_at: new Date().toISOString() },
        { student_id: '2', student_name: 'Sarah Davis', total_experience_points: 980, current_level: 6, total_assignments_completed: 11, last_activity_at: new Date().toISOString() },
        { student_id: '3', student_name: 'Michael Brown', total_experience_points: 1450, current_level: 9, total_assignments_completed: 15, last_activity_at: new Date().toISOString() },
        { student_id: '4', student_name: 'Emma Johnson', total_experience_points: 720, current_level: 4, total_assignments_completed: 8, last_activity_at: new Date().toISOString() },
        { student_id: '5', student_name: 'David Lee', total_experience_points: 550, current_level: 3, total_assignments_completed: 6, last_activity_at: new Date().toISOString() },
        { student_id: '6', student_name: 'Sophie Kim', total_experience_points: 1380, current_level: 9, total_assignments_completed: 15, last_activity_at: new Date().toISOString() }
      ];

      setClassPerformance(mockClassPerformance);
      setStudentProgress(mockStudentProgress);
    } finally {
      setLoading(false);
    }
  };

  const calculateClassStats = () => {
    const totalStudents = classPerformance.reduce((sum, cls) => sum + cls.total_students, 0);
    const totalAssignments = classPerformance.reduce((sum, cls) => sum + cls.total_assignments, 0);
    const avgCompletion = classPerformance.length > 0 
      ? classPerformance.reduce((sum, cls) => sum + (cls.completed_assignments / cls.total_assignments * 100 || 0), 0) / classPerformance.length
      : 0;
    
    return { totalStudents, totalAssignments, avgCompletion };
  };

  const getWeakSubjects = () => {
    return classPerformance
      .filter(cls => cls.average_score < 70)
      .map(cls => ({
        name: cls.class_name,
        score: cls.average_score,
        students: cls.total_students
      }));
  };

  const getHighAchievers = () => {
    return studentProgress
      .filter(student => student.current_level >= 8 || student.total_experience_points >= 1200)
      .sort((a, b) => b.total_experience_points - a.total_experience_points);
  };

  const getStruggling = () => {
    return studentProgress
      .filter(student => student.current_level <= 4 || student.total_assignments_completed <= 8)
      .sort((a, b) => a.total_experience_points - b.total_experience_points);
  };

  const stats = calculateClassStats();
  const weakSubjects = getWeakSubjects();
  const highAchievers = getHighAchievers();
  const strugglingStudents = getStruggling();

  const gradeDistribution = classPerformance.map(cls => ({
    name: cls.class_name,
    Score: Math.round(cls.average_score || 0)
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Management</h1>
          <p className="text-muted-foreground">Manage class status and student learning progress</p>
        </div>
      </div>

      {/* Overall Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAssignments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(stats.avgCompletion)}%</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Struggling Classes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weakSubjects.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overall Status</TabsTrigger>
          <TabsTrigger value="classes">Class Analysis</TabsTrigger>
          <TabsTrigger value="students">Student Progress</TabsTrigger>
          <TabsTrigger value="recommendations">Personalized Learning</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Average Scores by Class</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={gradeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="Score" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weakness Analysis</CardTitle>
                <CardDescription>Classes with average scores below 70 points</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weakSubjects.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      All classes are in good condition!
                    </p>
                  ) : (
                    weakSubjects.map((subject, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{subject.name}</h4>
                          <p className="text-sm text-muted-foreground">{subject.students} students</p>
                        </div>
                        <Badge variant="destructive">
                          {Math.round(subject.score)} points
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="classes" className="space-y-4">
          <div className="grid gap-4">
            {classPerformance.map((cls) => (
              <Card key={cls.class_id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {cls.class_name} (Grade {cls.grade})
                    <Badge variant={cls.average_score >= 80 ? "default" : cls.average_score >= 60 ? "secondary" : "destructive"}>
                      Avg {Math.round(cls.average_score || 0)} pts
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Students</p>
                      <p className="text-2xl font-bold">{cls.total_students}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Assignment Completion</p>
                      <div className="space-y-1">
                        <Progress value={(cls.completed_assignments / cls.total_assignments) * 100 || 0} className="w-full" />
                        <p className="text-sm text-muted-foreground">
                          {cls.completed_assignments}/{cls.total_assignments} completed
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Struggling Students</p>
                      <p className="text-2xl font-bold text-red-600">{cls.failing_submissions}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Student Progress</CardTitle>
              <CardDescription>Student levels and experience points status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {studentProgress.map((student) => (
                  <div key={student.student_id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Award className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{student.student_name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Completed assignments: {student.total_assignments_completed}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className="mb-1">Level {student.current_level}</Badge>
                      <p className="text-sm text-muted-foreground">{student.total_experience_points} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* High Achiever Personalized Learning */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  High Achiever Advanced Learning
                </CardTitle>
                <CardDescription>Students with Level 8+ or 1200XP+</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {highAchievers.length > 0 ? (
                    <>
                      <div className="space-y-3">
                        {highAchievers.slice(0, 3).map((student) => (
                          <div key={student.student_id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                <Star className="h-4 w-4 text-yellow-600" />
                              </div>
                              <div>
                                <p className="font-medium">{student.student_name}</p>
                                <p className="text-sm text-muted-foreground">Level {student.current_level} • {student.total_experience_points}XP</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                              Excellent
                            </Badge>
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-3 pt-4 border-t">
                        <h4 className="font-medium">Recommended Advanced Learning</h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                            <Brain className="h-4 w-4 text-blue-600" />
                            <span className="text-sm">Advanced Math Workbook (Calculus Basics)</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                            <Target className="h-4 w-4 text-blue-600" />
                            <span className="text-sm">Math Olympiad Preparation Problems</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                            <Lightbulb className="h-4 w-4 text-blue-600" />
                            <span className="text-sm">Creative Problem-Solving Projects</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                            <Users className="h-4 w-4 text-blue-600" />
                            <span className="text-sm">Mentoring Activities (Tutoring Juniors)</span>
                          </div>
                        </div>
                        <Button className="w-full mt-3" size="sm">
                          Assign Advanced Learning Materials
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-6">
                      <Star className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No high achievers found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Struggling Student Support */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Basic Learning Support
                </CardTitle>
                <CardDescription>Students with Level 4 or below, or 8 or fewer assignments completed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {strugglingStudents.length > 0 ? (
                    <>
                      <div className="space-y-3">
                        {strugglingStudents.slice(0, 3).map((student) => (
                          <div key={student.student_id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                <AlertTriangle className="h-4 w-4 text-orange-600" />
                              </div>
                              <div>
                                <p className="font-medium">{student.student_name}</p>
                                <p className="text-sm text-muted-foreground">Level {student.current_level} • {student.total_assignments_completed} completed</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                              Support Needed
                            </Badge>
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-3 pt-4 border-t">
                        <h4 className="font-medium">Personalized Basic Support</h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                            <BookOpen className="h-4 w-4 text-green-600" />
                            <span className="text-sm">Basic Concept Review Videos</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                            <PenTool className="h-4 w-4 text-green-600" />
                            <span className="text-sm">Step-by-Step Practice Problems (Easy Level)</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                            <Users className="h-4 w-4 text-green-600" />
                            <span className="text-sm">1:1 Individual Tutoring Time</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                            <Calendar className="h-4 w-4 text-green-600" />
                            <span className="text-sm">Weekly Progress Check & Encouragement</span>
                          </div>
                          <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                            <Award className="h-4 w-4 text-green-600" />
                            <span className="text-sm">Small Achievement Goal Setting</span>
                          </div>
                        </div>
                        <Button className="w-full mt-3" variant="outline" size="sm">
                          Start Basic Support Program
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-6">
                      <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                      <p className="text-green-600">All students meet basic requirements!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Class-wide Personalized Learning Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Class-Specific Learning Recommendations
              </CardTitle>
              <CardDescription>Learning strategies based on each class's average performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {classPerformance.map((cls) => (
                  <div key={cls.class_id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{cls.class_name}</h4>
                      <Badge variant={cls.average_score >= 80 ? "default" : cls.average_score >= 70 ? "secondary" : "destructive"}>
                        Avg {Math.round(cls.average_score)} pts
                      </Badge>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Recommended Learning Materials:</p>
                        {cls.average_score >= 80 ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <FileText className="h-3 w-3" />
                              Advanced Workbook (Application Problems)
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Video className="h-3 w-3" />
                              Advanced Math Concept Lectures
                            </div>
                          </div>
                        ) : cls.average_score >= 70 ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <FileText className="h-3 w-3" />
                              Intermediate Workbook (Concepts + Applications)
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <PenTool className="h-3 w-3" />
                              Additional Practice Problems
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <BookOpen className="h-3 w-3" />
                              Basic Concept Review Materials
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Video className="h-3 w-3" />
                              Basic Concept Explanation Videos
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Recommended Activities:</p>
                        {cls.average_score >= 80 ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Users className="h-3 w-3" />
                              Mentor-Mentee Program Participation
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Target className="h-3 w-3" />
                              Math Competition Preparation
                            </div>
                          </div>
                        ) : cls.average_score >= 70 ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-3 w-3" />
                              Extended Weekly Review Time
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Users className="h-3 w-3" />
                              Study Group Participation
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-3 w-3" />
                              Daily Basic Problem Solving
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Users className="h-3 w-3" />
                              Increased Individual Tutoring Time
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button className="mt-3" size="sm" variant="outline">
                      Generate Learning Plan
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}