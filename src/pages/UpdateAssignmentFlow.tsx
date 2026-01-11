import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AssignmentCreateForm from '@/components/AssignmentCreateForm';

const UpdateAssignmentFlow = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const handleStudentAnswersUpdate = (answers: any[], questions: string[]) => {
        console.log('Student answers updated:', answers.length);
    };

    const handleProceed = () => {
        navigate('/grading-analysis');
    };

    const handleCancel = () => {
        navigate(-1);
    };

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                <AssignmentCreateForm
                    assignmentId={id}
                    onStudentAnswersUpdate={handleStudentAnswersUpdate}
                    onProceed={handleProceed}
                    onCancel={handleCancel}
                />
            </div>
        </div>
    );
};

export default UpdateAssignmentFlow;
