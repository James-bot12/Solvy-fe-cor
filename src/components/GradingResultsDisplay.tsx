
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import StudentScoreList from './StudentScoreList';
import StudentAnswerDetail from './StudentAnswerDetail';
import GradingCriteriaDisplay from './GradingCriteriaDisplay';
import GradingCriteriaEditor from './GradingCriteriaEditor';
import GradingComplete from './GradingComplete';
import ScoreRangeEditor from './ScoreRangeEditor';

interface Student {
  id: string;
  name: string;
  score: number;
  finalScore: number;
  keywordScore: number;
  expressionScore: number;
  logicScore: number;
  answer: string;
  foundKeywords: string[];
  missingKeywords: string[];
}

interface GradingResultsDisplayProps {
  keywords: string[];
  onCancel: () => void;
}

const GradingResultsDisplay = ({ keywords, onCancel }: GradingResultsDisplayProps) => {
  const { toast } = useToast();
  const [selectedStudent, setSelectedStudent] = useState<string>('1');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showGradingEditor, setShowGradingEditor] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [keywordScores, setKeywordScores] = useState<{ [key: string]: number }>({
    '유전자': 3,
    'DNA': 3,
    '염색체': 2,
    '핵': 2,
    '세포막': 1,
    '리보솜': 1,
    '미토콘드리아': 2
  });

  const [scoreRanges, setScoreRanges] = useState({
    score4: 10,
    score3: 9,
    score2: 7,
    score1: 5
  });

  // 학생별 점수를 최종 점수로 변환하는 함수
  const convertToFinalScore = (studentScore: number): number => {
    if (studentScore >= scoreRanges.score4) return 4;
    if (studentScore >= scoreRanges.score3) return 3;
    if (studentScore >= scoreRanges.score2) return 2;
    if (studentScore >= scoreRanges.score1) return 1;
    return 0;
  };

  // 예시 학생 데이터
  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      name: '학생001',
      score: 12,
      finalScore: convertToFinalScore(12),
      keywordScore: 12,
      expressionScore: 9,
      logicScore: 8,
      answer: '유전자는 DNA로 구성되어 있으며, 염색체 안에 위치합니다. 세포의 핵에서 유전 정보를 담고 있어 생명체의 특성을 결정합니다. 리보솜에서 단백질 합성이 일어나며, 미토콘드리아는 에너지를 생산합니다.',
      foundKeywords: ['유전자', 'DNA', '염색체', '핵', '리보솜', '미토콘드리아'],
      missingKeywords: ['세포막']
    },
    {
      id: '2',
      name: '학생002',
      score: 8,
      finalScore: convertToFinalScore(8),
      keywordScore: 8,
      expressionScore: 7,
      logicScore: 6,
      answer: '유전자는 생명체의 특성을 결정하는 정보입니다. DNA는 이중나선 구조로 되어있고, 염색체는 DNA가 압축된 형태입니다. 세포막은 세포를 보호하는 역할을 합니다.',
      foundKeywords: ['유전자', 'DNA', '염색체', '세포막'],
      missingKeywords: ['핵', '리보솜', '미토콘드리아']
    },
    {
      id: '3',
      name: '학생003',
      score: 6,
      finalScore: convertToFinalScore(6),
      keywordScore: 6,
      expressionScore: 5,
      logicScore: 4,
      answer: '유전자는 부모로부터 자손에게 전달되는 정보입니다. DNA는 유전 정보를 담고 있으며, 핵 안에 존재합니다.',
      foundKeywords: ['유전자', 'DNA', '핵'],
      missingKeywords: ['염색체', '세포막', '리보솜', '미토콘드리아']
    },
    {
      id: '4',
      name: '학생004',
      score: 10,
      finalScore: convertToFinalScore(10),
      keywordScore: 10,
      expressionScore: 8,
      logicScore: 7,
      answer: '유전자와 DNA는 밀접한 관련이 있습니다. 염색체는 핵 안에 있으며, 세포막은 세포를 둘러싸고 있습니다. 리보솜에서는 단백질이 만들어집니다.',
      foundKeywords: ['유전자', 'DNA', '염색체', '핵', '세포막', '리보솜'],
      missingKeywords: ['미토콘드리아']
    },
    {
      id: '5',
      name: '학생005',
      score: 5,
      finalScore: convertToFinalScore(5),
      keywordScore: 5,
      expressionScore: 4,
      logicScore: 3,
      answer: '유전자는 생물의 특성을 나타내는 정보이고, DNA는 유전 물질입니다.',
      foundKeywords: ['유전자', 'DNA'],
      missingKeywords: ['염색체', '핵', '세포막', '리보솜', '미토콘드리아']
    }
  ]);

  const sortedStudents = [...students].sort((a, b) => {
    return sortOrder === 'desc' ? b.finalScore - a.finalScore : a.finalScore - b.finalScore;
  });

  const selectedStudentData = students.find(s => s.id === selectedStudent);

  const handleRegrade = () => {
    setShowGradingEditor(true);
  };

  const handleConfirmGrading = () => {
    setShowComplete(true);
  };

  const handleRegradingComplete = () => {
    setShowGradingEditor(false);
    toast({
      title: "재채점 완료",
      description: "새로운 기준으로 채점이 완료되었습니다.",
    });
  };

  const handleScoreRangesUpdate = (newRanges: typeof scoreRanges) => {
    setScoreRanges(newRanges);
    
    // 모든 학생의 최종 점수 재계산
    const updatedStudents = students.map(student => ({
      ...student,
      finalScore: convertToFinalScore(student.score)
    }));
    setStudents(updatedStudents);
    
    toast({
      title: "점수 기준 변경",
      description: "새로운 기준으로 최종 점수가 재계산되었습니다.",
    });
  };

  // 점수 구간이 변경되면 학생 점수 재계산
  useEffect(() => {
    const updatedStudents = students.map(student => ({
      ...student,
      finalScore: convertToFinalScore(student.score)
    }));
    setStudents(updatedStudents);
  }, [scoreRanges]);

  if (showComplete) {
    return (
      <GradingComplete 
        onViewResults={() => {
          // 채점 결과 페이지로 이동하는 로직
          toast({
            title: "채점 결과 확인",
            description: "채점 결과 페이지로 이동합니다.",
          });
        }}
        onGoHome={() => {
          setShowComplete(false);
          onCancel();
        }}
      />
    );
  }

  if (showGradingEditor) {
    return (
      <GradingCriteriaEditor
        keywords={keywords}
        currentScores={keywordScores}
        onScoresUpdate={setKeywordScores}
        onRegrade={handleRegradingComplete}
        onCancel={() => setShowGradingEditor(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">채점 결과</h2>
          <p className="text-gray-600 mt-1">학생별 채점 결과를 확인하고 기준을 수정하세요</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
        >
          <ArrowUpDown className="w-4 h-4 mr-2" />
          {sortOrder === 'desc' ? '높은 점수순' : '낮은 점수순'}
        </Button>
      </div>

      {/* 점수 변환 기준 설정 */}
      <ScoreRangeEditor
        studentScores={students.map(s => s.score)}
        currentRanges={scoreRanges}
        onRangesUpdate={handleScoreRangesUpdate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 좌측: 학생 목록 */}
        <div>
          <StudentScoreList
            students={sortedStudents}
            selectedStudent={selectedStudent}
            onSelectStudent={setSelectedStudent}
          />
        </div>

        {/* 우측: 선택된 학생 답안 상세 */}
        <div>
          {selectedStudentData && (
            <StudentAnswerDetail
              student={selectedStudentData}
              allKeywords={keywords}
            />
          )}
        </div>
      </div>

      {/* 액션 버튼 */}
      <Card className="mt-8">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Button onClick={handleRegrade} variant="outline" className="flex-1">
              다시 채점하기
            </Button>
            <Button onClick={handleConfirmGrading} className="flex-1 bg-primary hover:bg-primary/90">
              채점 확정하기
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GradingResultsDisplay;
