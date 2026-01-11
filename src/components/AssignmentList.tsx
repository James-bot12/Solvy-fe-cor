
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Assignment {
  id: string;
  title: string;
  grade: string;
  class: string;
  date: string;
  status: 'completed' | 'in-progress';
  totalStudents: number;
  avgScore: number;
}

interface AssignmentListProps {
  assignments: Assignment[];
  selectedAssignment: string | null;
  onSelectAssignment: (assignmentId: string) => void;
}

const AssignmentList = ({ assignments, selectedAssignment, onSelectAssignment }: AssignmentListProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>과제 목록</CardTitle>
        <CardDescription>채점이 완료된 과제들을 확인하세요</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {assignments.map((assignment) => (
          <div
            key={assignment.id}
            onClick={() => onSelectAssignment(assignment.id)}
            className={`p-4 border rounded-lg cursor-pointer transition-all ${
              selectedAssignment === assignment.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-medium text-gray-900">{assignment.title}</h3>
              <Badge variant={assignment.status === 'completed' ? 'default' : 'secondary'}>
                {assignment.status === 'completed' ? '완료' : '진행중'}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mb-2">
              {assignment.grade} {assignment.class} • {assignment.date}
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">학생 {assignment.totalStudents}명</span>
              <span className="text-gray-600">평균 {assignment.avgScore}점</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AssignmentList;
