
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface Student {
  id: string;
  name: string;
  score: number;
  finalScore: number;
  foundKeywords: string[];
  missingKeywords: string[];
}

interface StudentScoreListProps {
  students: Student[];
  selectedStudent: string;
  onSelectStudent: (studentId: string) => void;
}

const StudentScoreList = ({ students, selectedStudent, onSelectStudent }: StudentScoreListProps) => {
  const getScoreColor = (finalScore: number) => {
    if (finalScore >= 4) return 'text-green-600 bg-green-50 border-green-200';
    if (finalScore >= 3) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (finalScore >= 2) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (finalScore >= 1) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="font-semibold mb-4">Student Scores</h3>
        <div className="space-y-2">
          {students.map((student) => (
            <div
              key={student.id}
              onClick={() => onSelectStudent(student.id)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedStudent === student.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{student.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    Individual: {student.score} pts
                  </span>
                  <span className={`px-2 py-1 rounded text-sm font-medium border ${getScoreColor(student.finalScore)}`}>
                    Final: {student.finalScore} pts
                  </span>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Found keywords: {student.foundKeywords.length} 
                {student.missingKeywords.length > 0 && (
                  <span className="ml-2 text-red-500">
                    Missing: {student.missingKeywords.length}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default StudentScoreList;
