import React from 'react';
import { useNavigate } from 'react-router-dom';
import AutoGrading from './AutoGrading';

const GradingAnalysis = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">채점 & 분석</h1>
        <p className="text-muted-foreground mt-2">자동 채점부터 분석까지 통합 관리</p>
      </div>

      <AutoGrading />
    </div>
  );
};

export default GradingAnalysis;