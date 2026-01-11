import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, CheckCircle2, FileCheck, ArrowUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import StudentScoreList from './StudentScoreList';
import StudentAnswerDetail from './StudentAnswerDetail';
import GradingCriteriaDisplay from './GradingCriteriaDisplay';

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

interface FinalGradingStepProps {
  formData: any;
  classifiedData: any;
}

const FinalGradingStep = ({ formData, classifiedData }: FinalGradingStepProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isGrading, setIsGrading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gradingComplete, setGradingComplete] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>('1');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [keywordScores] = useState<{ [key: string]: number }>({
    '유전자': 3,
    'DNA': 3,
    '염색체': 2,
    '핵': 2,
    '세포막': 1,
    '리보솜': 1,
    '미토콘드리아': 2
  });

  const convertToFinalScore = (studentScore: number): number => {
    if (studentScore >= 10) return 4;
    if (studentScore >= 9) return 3;
    if (studentScore >= 7) return 2;
    if (studentScore >= 5) return 1;
    return 0;
  };

  const [students] = useState<Student[]>([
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

  useEffect(() => {
    startGrading();
  }, []);

  const startGrading = async () => {
    setIsGrading(true);
    setProgress(0);

    try {
      const totalStudents = formData.parsedData?.students?.length || 5;
      const increment = 100 / totalStudents;

      // 빠르게 진행
      for (let i = 0; i < totalStudents; i++) {
        await new Promise(resolve => setTimeout(resolve, 50));
        setProgress(prev => Math.min(prev + increment, 100));
      }

      setGradingComplete(true);
      
      toast({
        title: '채점 완료',
        description: `${totalStudents}명의 학생 답안 채점이 완료되었습니다.`,
      });
    } catch (error) {
      toast({
        title: '채점 오류',
        description: '채점 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    } finally {
      setIsGrading(false);
    }
  };

  const sortedStudents = [...students].sort((a, b) => {
    return sortOrder === 'desc' ? b.finalScore - a.finalScore : a.finalScore - b.finalScore;
  });

  const selectedStudentData = students.find(s => s.id === selectedStudent);
  const allKeywords = classifiedData?.allKeywords || Object.keys(keywordScores);

  const handleConfirm = () => {
    toast({
      title: '채점 확정',
      description: '채점 결과가 저장되었습니다.',
    });
    navigate('/grading-results');
  };

  if (isGrading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            자동 채점 진행 중
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            설정된 기준에 따라 학생 답안을 채점하고 있습니다.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 bg-muted/30 rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">채점 진행률</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>

          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              학생 답안을 채점하는 중입니다...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                채점 결과
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                학생별 채점 결과를 확인하고 필요시 기준을 수정하세요
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              {sortOrder === 'desc' ? '높은 점수순' : '낮은 점수순'}
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <StudentScoreList
            students={sortedStudents}
            selectedStudent={selectedStudent}
            onSelectStudent={setSelectedStudent}
          />
        </div>

        <div>
          {selectedStudentData && (
            <StudentAnswerDetail
              student={selectedStudentData}
              allKeywords={allKeywords}
            />
          )}
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Button 
              onClick={() => {
                toast({
                  title: '재채점 시작',
                  description: '새로운 기준으로 재채점을 시작합니다.',
                });
                startGrading();
              }} 
              variant="outline" 
              className="flex-1"
            >
              다시 채점하기
            </Button>
            <Button onClick={handleConfirm} className="flex-1 bg-primary hover:bg-primary/90">
              채점 확정하기
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinalGradingStep;
