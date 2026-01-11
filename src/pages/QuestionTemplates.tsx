import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { useSampleData } from '@/hooks/useAutoGradingData';

const QuestionTemplates = () => {
  const navigate = useNavigate();
  const { sampleQuestions } = useSampleData();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          뒤로 가기
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-foreground">문항 템플릿</h1>
        <p className="text-muted-foreground mt-2">다양한 문항 템플릿을 확인하고 활용하세요</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sampleQuestions.map((question) => (
          <Card key={question.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileQuestion className="w-5 h-5 text-primary" />
                <CardTitle className="text-base">{question.title}</CardTitle>
              </div>
              <CardDescription>
                {question.grade} {question.subject}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-2">{question.description}</p>
              <p className="text-xs text-muted-foreground">작성자: {question.author}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default QuestionTemplates;
