import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { StepIndicator } from '@/components/ui/step-indicator';
import KeywordClassificationStep from '@/components/KeywordClassificationStep';
import FinalGradingStep from '@/components/FinalGradingStep';

const AutoGradingFlow = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [assignmentData, setAssignmentData] = useState<any>(null);
  const [classifiedData, setClassifiedData] = useState<any>(null);

  useEffect(() => {
    // 과제 생성에서 전달된 데이터 받기
    if (location.state?.formData) {
      setAssignmentData(location.state.formData);
    } else {
      // 데이터가 없으면 과제 생성 페이지로 리다이렉트
      navigate('/assignment/create');
    }
  }, [location, navigate]);

  const stepLabels = ['키워드 분류', '자동 채점'];

  const handleStep1Complete = (data: any) => {
    setClassifiedData(data);
    setCurrentStep(2);
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate('/assignment/create');
    }
  };

  if (!assignmentData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">자동 채점</h1>
          <p className="text-muted-foreground">키워드를 분류하고 자동 채점을 진행하세요</p>
        </div>

        <StepIndicator 
          currentStep={currentStep} 
          totalSteps={2} 
          stepLabels={stepLabels}
        />

        <div className="mt-8">
          {currentStep === 1 && (
            <KeywordClassificationStep
              parsedData={assignmentData.parsedData}
              keywords={assignmentData.keywords}
              logicRules={assignmentData.logicRules}
              onNext={handleStep1Complete}
              onBack={handleBack}
            />
          )}

          {currentStep === 2 && (
            <FinalGradingStep
              formData={assignmentData}
              classifiedData={classifiedData}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AutoGradingFlow;
