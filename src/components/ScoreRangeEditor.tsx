import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings } from 'lucide-react';

interface ScoreRangeEditorProps {
  studentScores: number[];
  currentRanges: {
    score4: number;
    score3: number;
    score2: number;
    score1: number;
  };
  onRangesUpdate: (ranges: {
    score4: number;
    score3: number;
    score2: number;
    score1: number;
  }) => void;
}

const ScoreRangeEditor = ({ studentScores, currentRanges, onRangesUpdate }: ScoreRangeEditorProps) => {
  const [ranges, setRanges] = useState(currentRanges);
  const [showEditor, setShowEditor] = useState(false);

  const maxScore = Math.max(...studentScores);
  const minScore = Math.min(...studentScores);

  // 점수 분포 계산
  const getDistribution = () => {
    const sortedScores = [...studentScores].sort((a, b) => b - a);
    return sortedScores;
  };

  const handleRangeChange = (key: keyof typeof ranges, value: string) => {
    const numValue = parseInt(value) || 0;
    setRanges(prev => ({ ...prev, [key]: numValue }));
  };

  const handleApply = () => {
    // 유효성 검사: 점수 구간이 내림차순이어야 함
    if (ranges.score4 < ranges.score3 || 
        ranges.score3 < ranges.score2 || 
        ranges.score2 < ranges.score1) {
      alert('점수 구간은 내림차순이어야 합니다 (4점 ≥ 3점 ≥ 2점 ≥ 1점)');
      return;
    }
    
    onRangesUpdate(ranges);
    setShowEditor(false);
  };

  const distribution = getDistribution();

  if (!showEditor) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm mb-2">현재 점수 변환 기준</h3>
              <div className="flex gap-4 text-sm">
                <span className="text-green-600 font-medium">4점: {ranges.score4}점 이상</span>
                <span className="text-blue-600 font-medium">3점: {ranges.score3}~{ranges.score4-1}점</span>
                <span className="text-yellow-600 font-medium">2점: {ranges.score2}~{ranges.score3-1}점</span>
                <span className="text-orange-600 font-medium">1점: {ranges.score1}~{ranges.score2-1}점</span>
                <span className="text-red-600 font-medium">0점: {ranges.score1}점 미만</span>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowEditor(true)}
            >
              <Settings className="w-4 h-4 mr-2" />
              기준 수정
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-lg">점수 변환 기준 설정</CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          학생들의 점수: {minScore}점 ~ {maxScore}점 (총 {studentScores.length}명)
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 점수 분포 */}
        <div>
          <Label className="text-sm font-medium mb-2 block">점수 분포</Label>
          <div className="flex gap-1 items-end h-20 bg-white p-3 rounded-lg">
            {distribution.map((score, idx) => (
              <div 
                key={idx}
                className="flex-1 bg-blue-400 rounded-t"
                style={{ 
                  height: `${(score / maxScore) * 100}%`,
                  minHeight: '8px'
                }}
                title={`${score}점`}
              />
            ))}
          </div>
          <div className="flex gap-1 mt-1 text-xs text-gray-600">
            {distribution.map((score, idx) => (
              <div key={idx} className="flex-1 text-center">{score}</div>
            ))}
          </div>
        </div>

        {/* 점수 구간 설정 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="score4" className="text-sm">
              최종 4점 기준 (이상)
            </Label>
            <Input
              id="score4"
              type="number"
              value={ranges.score4}
              onChange={(e) => handleRangeChange('score4', e.target.value)}
              className="mt-1"
              min={0}
              max={maxScore}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {ranges.score4}점 이상인 학생은 4점
            </p>
          </div>

          <div>
            <Label htmlFor="score3" className="text-sm">
              최종 3점 기준 (이상)
            </Label>
            <Input
              id="score3"
              type="number"
              value={ranges.score3}
              onChange={(e) => handleRangeChange('score3', e.target.value)}
              className="mt-1"
              min={0}
              max={maxScore}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {ranges.score3}~{ranges.score4-1}점인 학생은 3점
            </p>
          </div>

          <div>
            <Label htmlFor="score2" className="text-sm">
              최종 2점 기준 (이상)
            </Label>
            <Input
              id="score2"
              type="number"
              value={ranges.score2}
              onChange={(e) => handleRangeChange('score2', e.target.value)}
              className="mt-1"
              min={0}
              max={maxScore}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {ranges.score2}~{ranges.score3-1}점인 학생은 2점
            </p>
          </div>

          <div>
            <Label htmlFor="score1" className="text-sm">
              최종 1점 기준 (이상)
            </Label>
            <Input
              id="score1"
              type="number"
              value={ranges.score1}
              onChange={(e) => handleRangeChange('score1', e.target.value)}
              className="mt-1"
              min={0}
              max={maxScore}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {ranges.score1}~{ranges.score2-1}점인 학생은 1점
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-xs text-yellow-800">
            <strong>참고:</strong> {ranges.score1}점 미만인 학생은 0점이 됩니다.
          </p>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          <Button 
            onClick={handleApply}
            className="flex-1"
          >
            적용하기
          </Button>
          <Button 
            variant="outline"
            onClick={() => {
              setRanges(currentRanges);
              setShowEditor(false);
            }}
            className="flex-1"
          >
            취소
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScoreRangeEditor;
