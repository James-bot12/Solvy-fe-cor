
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileQuestion } from 'lucide-react';

interface SampleQuestion {
  id: number;
  title: string;
  subject: string;
  grade: string;
  description: string;
  author: string;
}

interface SampleQuestionsSectionProps {
  questions: SampleQuestion[];
}

const SampleQuestionsSection = ({ questions }: SampleQuestionsSectionProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">문항 템플릿</h2>
        <Button
          onClick={() => navigate('/question-templates')}
          className="bg-[hsl(var(--view-all))] text-[hsl(var(--view-all-foreground))] hover:bg-[hsl(var(--view-all))]/90"
        >
          전체보기
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {questions.map((question) => (
          <Card key={question.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileQuestion className="w-5 h-5 text-green-600" />
                <CardTitle className="text-base">{question.title}</CardTitle>
              </div>
              <CardDescription>{question.grade} {question.subject} • {question.author}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{question.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SampleQuestionsSection;
