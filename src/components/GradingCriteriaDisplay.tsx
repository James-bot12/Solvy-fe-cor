
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Edit3, Save, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveJSON } from '@/utils/localStorageManager';

interface GradingCriteriaDisplayProps {
  keywords: string[];
  keywordScores: { [key: string]: number };
  onRegrade: () => void;
  onConfirm: () => void;
}

const GradingCriteriaDisplay = ({ keywords, keywordScores, onRegrade, onConfirm }: GradingCriteriaDisplayProps) => {
  const { toast } = useToast();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [criteriaText, setCriteriaText] = useState({
    excellent: '모든 핵심 키워드(유전자, DNA, 염색체, 핵)가 포함되어 있으며, 각 개념 간의 관계를 명확히 설명한 경우',
    good: '핵심 키워드 중 일부(유전자, DNA 중 1개 이상)가 포함되어 있고, 기본적인 개념 이해를 보여준 경우', 
    poor: '키워드가 포함되어 있지않거나, 개념에 대한 이해가 부족한 경우'
  });

  const totalScore = Object.values(keywordScores).reduce((sum, score) => sum + score, 0);

  // 점수별로 키워드 그룹화
  const keywordsByScore = keywords.reduce((acc, keyword) => {
    const score = keywordScores[keyword] || 0;
    if (!acc[score]) {
      acc[score] = [];
    }
    acc[score].push(keyword);
    return acc;
  }, {} as { [score: number]: string[] });

  // 점수별 색상 설정
  const getScoreColor = (score: number) => {
    if (score >= 3) return 'bg-green-100 border-green-200 text-green-800';
    if (score >= 2) return 'bg-blue-100 border-blue-200 text-blue-800';
    if (score >= 1) return 'bg-yellow-100 border-yellow-200 text-yellow-800';
    return 'bg-gray-100 border-gray-200 text-gray-800';
  };

  const handleSaveEdit = (section: string) => {
    saveJSON('auto-grading_grading-criteria', {
      section,
      text: criteriaText[section]
    });
    setEditingSection(null);
    toast({
      title: "채점 기준 수정됨",
      description: "채점 기준이 성공적으로 수정되었습니다.",
    });
  };

  const handleCancelEdit = (section: string) => {
    setEditingSection(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>채점 기준표</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 키워드별 배점 - 점수별로 그룹화 */}
        <div>
          <h4 className="font-medium mb-3">키워드별 배점</h4>
          <div className="space-y-3">
            {Object.entries(keywordsByScore)
              .sort(([a], [b]) => Number(b) - Number(a))
              .map(([score, keywordList]) => (
                <div 
                  key={score}
                  className={`p-4 rounded-lg border-2 ${getScoreColor(Number(score))}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg">{score}점</span>
                    <span className="text-sm opacity-70">({keywordList.length}개 키워드)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {keywordList.map((keyword) => (
                      <span 
                        key={keyword}
                        className="px-3 py-1 bg-white bg-opacity-70 rounded-full text-sm font-medium"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-t-2 border-blue-200">
              <span className="font-bold">총점</span>
              <span className="text-blue-600 font-bold text-lg">{totalScore}점</span>
            </div>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-3 pt-4 border-t">
          <Button onClick={onRegrade} variant="outline" className="flex-1">
            다시 채점하기
          </Button>
          <Button onClick={onConfirm} className="flex-1 bg-primary hover:bg-primary/90">
            채점 확정하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GradingCriteriaDisplay;
