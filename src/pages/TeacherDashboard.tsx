import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Progress } from '@/components/ui/progress';
import { BookOpen, Calendar as CalendarIcon, PlusCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ClassBreakdown {
  name: string;
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
}

interface TeacherAssignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // ISO date
  classes: ClassBreakdown[];
}

const sampleTeacherAssignments: TeacherAssignment[] = [
  {
    id: 'a1',
    title: 'Midterm Exam',
    subject: 'Mathematics',
    dueDate: '2025-07-30',
    classes: [
      { name: 'Class 1A', completed: 12, inProgress: 1, notStarted: 0, total: 13 },
      { name: 'Class 1B', completed: 13, inProgress: 1, notStarted: 1, total: 15 }
    ],
  },
  {
    id: 'a2',
    title: 'Reading Comprehension',
    subject: 'English',
    dueDate: '2025-07-28',
    classes: [
      { name: 'Class 1A', completed: 9, inProgress: 3, notStarted: 1, total: 13 },
      { name: 'Class 1B', completed: 9, inProgress: 5, notStarted: 1, total: 15 }
    ],
  },
  {
    id: 'a3',
    title: 'Lab Report: Oxygen Properties',
    subject: 'Science',
    dueDate: '2025-08-05',
    classes: [
      { name: 'Class 1A', completed: 5, inProgress: 5, notStarted: 3, total: 13 },
      { name: 'Class 1B', completed: 7, inProgress: 6, notStarted: 2, total: 15 }
    ],
  },
];

const TeacherDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    document.title = 'Teacher Dashboard | EduGrader';
  }, []);

  const assignments = sampleTeacherAssignments; // Replace with Supabase data when backend is ready

  const getTotals = (a: TeacherAssignment) => {
    const total = a.classes.reduce((acc, c) => acc + c.total, 0);
    const completed = a.classes.reduce((acc, c) => acc + c.completed, 0);
    const inProgress = a.classes.reduce((acc, c) => acc + c.inProgress, 0);
    const notStarted = a.classes.reduce((acc, c) => acc + c.notStarted, 0);
    const pct = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, notStarted, pct };
  };

  const datesWithAssignments = useMemo(() => {
    return assignments.map(a => new Date(a.dueDate));
  }, [assignments]);

  const assignmentsForDate = (date?: Date) => {
    if (!date) return [] as TeacherAssignment[];
    const ds = date.toISOString().split('T')[0];
    return assignments.filter(a => a.dueDate === ds);
  };

  return (
    <div className='px-6 py-2'>
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">
            Hello, {user?.name}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here are the overview of your assignments and schedule</p>
      </header>

      <section className="mb-6">
        <Button onClick={() => navigate('/create-assignment-new')} className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-secondary-foreground">
          <PlusCircle className="h-4 w-4" />
          Create New Assignment
        </Button>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Assignments list */}
        <article className="lg:col-span-7">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <BookOpen className="h-5 w-5 text-primary" />
                My Assignments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <div className="text-center py-10 text-gray-500">No assignments yet. Create your first assignment.</div>
              ) : (
                <div className="space-y-4">
                  {assignments.map((a) => {
                    const t = getTotals(a);
                    return (
                      <div key={a.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-lg">{a.title}</h3>
                            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-600">
                              <Badge variant="outline" className="bg-blue-50">{a.subject}</Badge>
                              <span className="flex items-center gap-1 text-orange-600 font-medium">
                                <CalendarIcon className="h-4 w-4" /> Due: {new Date(a.dueDate).toLocaleDateString()}
                              </span>
                              <span className="text-gray-500">Total {t.total} students</span>
                            </div>
                            <div className="mt-3">
                              <Progress value={t.pct} />
                              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                                <div className="bg-green-50 p-2 rounded">
                                  <div className="font-bold text-green-600">{t.completed}</div>
                                  <div className="text-green-700">Completed</div>
                                </div>
                                <div className="bg-yellow-50 p-2 rounded">
                                  <div className="font-bold text-yellow-600">{t.inProgress}</div>
                                  <div className="text-yellow-700">In Progress</div>
                                </div>
                                <div className="bg-red-50 p-2 rounded">
                                  <div className="font-bold text-red-600">{t.notStarted}</div>
                                  <div className="text-red-700">Not Started</div>
                                </div>
                              </div>
                            </div>

                            {/* Class breakdown chips */}
                            <div className="mt-3 flex flex-wrap gap-2">
                              {a.classes.map((c) => (
                                <div key={c.name} className="text-xs px-2 py-1 rounded border bg-white">
                                  <span className="font-medium">{c.name}</span>
                                  <span className="mx-1">•</span>
                                  <span className="text-green-600">{c.completed}</span>
                                  <span className="mx-1">/</span>
                                  <span className="text-gray-600">{c.total}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 min-w-[140px]">
                            <Button variant="outline" onClick={() => navigate('/assignment-management')}>Manage</Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </article>

        {/* Calendar */}
        <aside className="lg:col-span-3">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarIcon className="h-5 w-5 text-primary" />
                Teaching Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <style>{`
                .calendar-day-has-assignment{position:relative}
                .calendar-day-has-assignment::after{content:'';position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:4px;height:4px;background-color:#22c55e;border-radius:50%}
              `}</style>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                modifiers={{ hasAssignment: datesWithAssignments }}
                modifiersClassNames={{ hasAssignment: 'calendar-day-has-assignment' }}
                className="w-full border rounded-lg"
              />

              {selectedDate && assignmentsForDate(selectedDate).length > 0 && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                  <h4 className="font-medium text-green-800 mb-2">
                    {selectedDate.toLocaleDateString()} Due Assignments
                  </h4>
                  <div className="space-y-2">
                    {assignmentsForDate(selectedDate).map((a) => (
                      <div key={a.id} className="bg-white p-2 rounded border">
                        <div className="text-sm font-medium text-gray-900">{a.title}</div>
                        <div className="text-xs text-gray-600">{a.subject}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedDate && assignmentsForDate(selectedDate).length === 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600 text-center">
                  No assignments due on this day
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  );
};

export default TeacherDashboard;
