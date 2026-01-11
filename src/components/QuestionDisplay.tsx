
import React from 'react';

interface QuestionDisplayProps {
  questionNumber: string;
  questionText: string;
}

const QuestionDisplay = ({ questionNumber, questionText }: QuestionDisplayProps) => {
  return (
    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
      <h3 className="font-medium text-blue-900 mb-3">{questionNumber}번 문항</h3>
      <div className="bg-white p-4 rounded border border-blue-200">
        <p className="text-blue-800 whitespace-pre-wrap leading-relaxed">
          {questionText}
        </p>
      </div>
    </div>
  );
};

export default QuestionDisplay;
