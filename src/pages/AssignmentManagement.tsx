import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { PlusCircle, Users, BarChart3, FileText, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import CreateAssignmentNew from './CreateAssignmentNew';
import StudentRoster from './StudentRoster';
import StudentManagement from './StudentManagement';
import { useLocation } from 'react-router-dom';

const AssignmentManagement = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [expandedAssignments, setExpandedAssignments] = useState<number[]>([]);
  const { toast } = useToast();
  const location = useLocation();

  // Assignment progress sample data with class breakdown
  const assignmentProgress = [
    { 
      assignment: 'Midterm Exam', 
      totalStudents: 28, 
      completed: 25, 
      inProgress: 2, 
      notStarted: 1,
      classes: [
        { name: 'Class 1A', completed: 12, inProgress: 1, notStarted: 0, total: 13 },
        { name: 'Class 1B', completed: 13, inProgress: 1, notStarted: 1, total: 15 }
      ]
    },
    { 
      assignment: 'Math Problem Solving', 
      totalStudents: 28, 
      completed: 20, 
      inProgress: 5, 
      notStarted: 3,
      classes: [
        { name: 'Class 1A', completed: 10, inProgress: 2, notStarted: 1, total: 13 },
        { name: 'Class 1B', completed: 10, inProgress: 3, notStarted: 2, total: 15 }
      ]
    },
    { 
      assignment: 'English Reading Comprehension', 
      totalStudents: 28, 
      completed: 18, 
      inProgress: 8, 
      notStarted: 2,
      classes: [
        { name: 'Class 1A', completed: 9, inProgress: 3, notStarted: 1, total: 13 },
        { name: 'Class 1B', completed: 9, inProgress: 5, notStarted: 1, total: 15 }
      ]
    },
  ];

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  const toggleAssignmentExpansion = (index: number) => {
    setExpandedAssignments(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const sendNotificationToStudents = (assignmentName: string, notStartedCount: number) => {
    toast({
      title: "Notification Sent",
      description: `Reminder sent to ${notStartedCount} students for "${assignmentName}"`
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assignment Management</h1>
          <p className="text-gray-600 mt-2">From assignment creation to student management in one place</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="create" className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            Create Assignment
          </TabsTrigger>
          <TabsTrigger value="progress" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Progress Status
          </TabsTrigger>
          <TabsTrigger value="roster" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Student Roster
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Student Management
          </TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6">
          <CreateAssignmentNew />
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Assignment Progress Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assignmentProgress.map((item, index) => (
                    <Collapsible 
                      key={index} 
                      open={expandedAssignments.includes(index)}
                      onOpenChange={() => toggleAssignmentExpansion(index)}
                    >
                      <div className="border rounded-lg p-4">
                        <CollapsibleTrigger className="w-full">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{item.assignment}</h3>
                              {expandedAssignments.includes(index) ? 
                                <ChevronUp className="w-4 h-4" /> : 
                                <ChevronDown className="w-4 h-4" />
                              }
                            </div>
                            <span className="text-sm text-gray-500">Total {item.totalStudents} students</span>
                          </div>
                        </CollapsibleTrigger>
                        
                        <div className="grid grid-cols-3 gap-4 text-center mb-3">
                          <div className="bg-green-50 p-3 rounded">
                            <div className="text-2xl font-bold text-green-600">{item.completed}</div>
                            <div className="text-sm text-green-700">Completed</div>
                          </div>
                          <div className="bg-yellow-50 p-3 rounded">
                            <div className="text-2xl font-bold text-yellow-600">{item.inProgress}</div>
                            <div className="text-sm text-yellow-700">In Progress</div>
                          </div>
                          <div className="bg-red-50 p-3 rounded">
                            <div className="text-2xl font-bold text-red-600">{item.notStarted}</div>
                            <div className="text-sm text-red-700">Not Started</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 mr-4">
                            <div 
                              className="bg-green-500 h-2 rounded-full" 
                              style={{ width: `${(item.completed / item.totalStudents) * 100}%` }}
                            ></div>
                          </div>
                          {item.notStarted > 0 && (
                            <Button 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                sendNotificationToStudents(item.assignment, item.notStarted);
                              }}
                              className="flex items-center gap-1"
                            >
                              <Bell className="w-3 h-3" />
                              Send Reminder
                            </Button>
                          )}
                        </div>

                        <CollapsibleContent className="mt-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h4 className="font-medium mb-3">Class Breakdown:</h4>
                            <div className="space-y-3">
                              {item.classes.map((cls, clsIndex) => (
                                <div key={clsIndex} className="bg-white rounded p-3">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-medium">{cls.name}</h5>
                                    <span className="text-sm text-gray-500">{cls.total} students</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                                    <div className="bg-green-100 p-2 rounded">
                                      <div className="font-bold text-green-600">{cls.completed}</div>
                                      <div className="text-green-700">Completed</div>
                                    </div>
                                    <div className="bg-yellow-100 p-2 rounded">
                                      <div className="font-bold text-yellow-600">{cls.inProgress}</div>
                                      <div className="text-yellow-700">In Progress</div>
                                    </div>
                                    <div className="bg-red-100 p-2 rounded">
                                      <div className="font-bold text-red-600">{cls.notStarted}</div>
                                      <div className="text-red-700">Not Started</div>
                                    </div>
                                  </div>
                                  <div className="mt-2 bg-gray-200 rounded-full h-1">
                                    <div 
                                      className="bg-green-500 h-1 rounded-full" 
                                      style={{ width: `${(cls.completed / cls.total) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="roster" className="space-y-6">
          <StudentRoster />
        </TabsContent>

        <TabsContent value="management" className="space-y-6">
          <StudentManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AssignmentManagement;