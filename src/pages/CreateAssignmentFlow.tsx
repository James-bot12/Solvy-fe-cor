import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AssignmentCreateForm from '@/components/AssignmentCreateForm';

const CreateAssignmentFlow = () => {
  const navigate = useNavigate();

  // Handler for student answers update - can log or prepare generic flow state if needed
  const handleStudentAnswersUpdate = (answers: any[], questions: string[]) => {
    console.log('Student answers updated:', answers.length);
  };

  const handleProceed = () => {
    // Navigate to Grading or Dashboard after creation
    navigate('/grading-analysis');
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <AssignmentCreateForm
          onStudentAnswersUpdate={handleStudentAnswersUpdate}
          onProceed={handleProceed}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default CreateAssignmentFlow;
