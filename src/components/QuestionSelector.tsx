
import React from 'react';
import { Button } from '@/components/ui/button';

interface QuestionSelectorProps {
  questionNumbers: string[];
  selectedQuestion: string;
  onQuestionSelect: (questionNum: string) => void;
}

const QuestionSelector = ({ questionNumbers, selectedQuestion, onQuestionSelect }: QuestionSelectorProps) => {
  return (
    <div className="flex gap-2 border-b pb-4">
      {questionNumbers.map((questionNum) => (
        <Button
          key={questionNum}
          variant={selectedQuestion === questionNum ? "default" : "outline"}
          onClick={() => onQuestionSelect(questionNum)}
          className="min-w-24"
        >
          {questionNum}번 문항
        </Button>
      ))}
    </div>
  );
};

export default QuestionSelector;
