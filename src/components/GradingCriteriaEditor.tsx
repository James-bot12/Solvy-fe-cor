
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface KeywordScore {
  keyword: string;
  score: number;
  description: string;
}

interface GradingCriteriaEditorProps {
  keywords: string[];
  currentScores: { [key: string]: number };
  onScoresUpdate: (scores: { [key: string]: number }) => void;
  onRegrade: () => void;
  onCancel: () => void;
}

const GradingCriteriaEditor = ({ 
  keywords, 
  currentScores, 
  onScoresUpdate, 
  onRegrade, 
  onCancel 
}: GradingCriteriaEditorProps) => {
  const { toast } = useToast();
  const [scores, setScores] = useState<{ [key: string]: number }>(currentScores);

  const handleScoreChange = (keyword: string, score: number) => {
    setScores(prev => ({
      ...prev,
      [keyword]: score
    }));
  };

  const handleSaveAndRegrade = () => {
    onScoresUpdate(scores);
    onRegrade();
    toast({
      title: "채점 기준 업데이트",
      description: "새로운 기준으로 재채점을 진행합니다.",
    });
  };

  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">채점 기준 수정</h2>
          <p className="text-gray-600 mt-1">키워드별 배점을 수정하여 재채점할 수 있습니다</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">총 배점</p>
          <p className="text-2xl font-bold text-blue-600">{totalScore}점</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>키워드별 배점 설정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {keywords.map((keyword) => (
            <div key={keyword} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <Label className="font-medium">{keyword}</Label>
                <p className="text-sm text-gray-500">
                  {keyword.includes('유전') && '유전학 관련 핵심 개념'}
                  {keyword.includes('세포') && '세포학 관련 핵심 개념'}
                  {!keyword.includes('유전') && !keyword.includes('세포') && '중요 키워드'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  max="10"
                  value={scores[keyword] || 0}
                  onChange={(e) => handleScoreChange(keyword, Number(e.target.value))}
                  className="w-20 text-center"
                />
                <span className="text-sm text-gray-500">점</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-medium text-blue-800 mb-2">채점 기준 미리보기</h3>
        <div className="space-y-2 text-sm">
          <p>• 모든 키워드 포함: {totalScore}점</p>
          <p>• 일부 키워드 포함: 해당 키워드 점수의 합</p>
          <p>• 키워드 미포함: 0점</p>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button onClick={onCancel} variant="outline">
          취소
        </Button>
        <Button onClick={handleSaveAndRegrade} className="bg-blue-600 hover:bg-blue-700">
          채점 다시하기
        </Button>
      </div>
    </div>
  );
};

export default GradingCriteriaEditor;
