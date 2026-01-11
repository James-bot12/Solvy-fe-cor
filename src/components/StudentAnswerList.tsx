
import React from 'react';
import StudentAnswerCard from './StudentAnswerCard';

interface StudentAnswer {
  id: string;
  name: string;
  questions: { [key: string]: string };
}

interface StudentAnswerListProps {
  students: StudentAnswer[];
  selectedQuestion: string;
  maskingEnabled: boolean;
  onAnswerUpdate: (studentId: string, questionId: string, newAnswer: string) => void;
}

const StudentAnswerList = ({ 
  students, 
  selectedQuestion, 
  maskingEnabled, 
  onAnswerUpdate 
}: StudentAnswerListProps) => {
  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {students.map((student) => (
        <StudentAnswerCard
          key={`${student.id}-${selectedQuestion}`}
          student={student}
          selectedQuestion={selectedQuestion}
          maskingEnabled={maskingEnabled}
          onAnswerUpdate={onAnswerUpdate}
        />
      ))}
    </div>
  );
};

export default StudentAnswerList;
