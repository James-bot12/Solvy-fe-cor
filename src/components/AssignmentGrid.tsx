
import React from 'react';
import AssignmentCard from './AssignmentCard';
import CreateAssignmentCard from './CreateAssignmentCard';

interface AssignmentGridProps {
  assignments: any[];
  sampleAssignments: any[];
  onCreateNew: () => void;
  onContinueAssignment: (assignmentId: string) => void;
  onUpdateAssignment?: (assignmentId: string) => void;
  onDeleteAssignment?: (assignmentId: string) => void;
}

const AssignmentGrid = ({
  assignments,
  sampleAssignments,
  onCreateNew,
  onContinueAssignment,
  onUpdateAssignment,
  onDeleteAssignment
}: AssignmentGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <CreateAssignmentCard onClick={onCreateNew} />

      {/* 실제 데이터베이스 과제들 */}
      {assignments.map((assignment) => (
        <AssignmentCard
          key={assignment.id}
          assignment={assignment}
          onContinue={onContinueAssignment}
          onUpdate={onUpdateAssignment}
          onDelete={onDeleteAssignment}
        />
      ))}

      {/* 샘플 과제들 */}
      {sampleAssignments.map((assignment) => (
        <AssignmentCard
          key={`sample-${assignment.id}`}
          assignment={assignment}
          onContinue={onContinueAssignment}
          isSample={true}
        />
      ))}
    </div>
  );
};

export default AssignmentGrid;
