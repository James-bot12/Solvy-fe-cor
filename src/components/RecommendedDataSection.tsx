
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen } from 'lucide-react';

interface RecommendedData {
  id: number;
  title: string;
  grade: string;
  subject: string;
  description: string;
  keywords: string[];
}

interface RecommendedDataSectionProps {
  data: RecommendedData[];
}

const RecommendedDataSection = ({ data }: RecommendedDataSectionProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">추천 자료</h2>
        <Button
          onClick={() => navigate('/recommended-data')}
          className="bg-[hsl(var(--view-all))] text-[hsl(var(--view-all-foreground))] hover:bg-[hsl(var(--view-all))]/90"
        >
          전체보기
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <CardTitle className="text-base">{item.title}</CardTitle>
              </div>
              <CardDescription>{item.grade} {item.subject}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-3">{item.description}</p>
              <div className="flex flex-wrap gap-1">
                {item.keywords.map((keyword, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                    {keyword}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default RecommendedDataSection;
