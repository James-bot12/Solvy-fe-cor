
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Users, Eye } from 'lucide-react';

interface ReferenceAssignment {
  id: number;
  title: string;
  teacher: string;
  grade: string;
  subject: string;
  avgScore: number;
  standardDeviation: number;
  difficulty: string;
  studentCount: number;
}

interface ReferenceAssignmentsProps {
  showDialog: boolean;
  onDialogChange: (open: boolean) => void;
}

const ReferenceAssignments = ({ showDialog, onDialogChange }: ReferenceAssignmentsProps) => {
  const referenceAssignments: ReferenceAssignment[] = [
    { 
      id: 1, 
      title: "유전학 기초 평가", 
      teacher: "박선생님", 
      grade: "고1", 
      subject: "생명과학",
      avgScore: 78.5,
      standardDeviation: 12.3,
      difficulty: "중",
      studentCount: 30
    },
    { 
      id: 2, 
      title: "화학 반응식 서술", 
      teacher: "이선생님", 
      grade: "고2", 
      subject: "화학",
      avgScore: 82.1,
      standardDeviation: 8.7,
      difficulty: "하",
      studentCount: 28
    }
  ];

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            다른 선생님들의 과제물 참고
          </CardTitle>
          <CardDescription>다른 선생님들이 출제한 과제물을 참고하여 학습하세요</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {referenceAssignments.slice(0, 2).map((ref) => (
              <div key={ref.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{ref.title}</h4>
                    <p className="text-sm text-gray-500">{ref.teacher} • {ref.grade} {ref.subject}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onDialogChange(true)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Button 
            variant="outline" 
            className="w-full mt-4"
            onClick={() => onDialogChange(true)}
          >
            더 많은 과제물 보기
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={onDialogChange}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>다른 선생님들의 과제물</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {referenceAssignments.map((ref) => (
              <Card key={ref.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{ref.title}</h3>
                      <p className="text-sm text-gray-500">{ref.teacher} • {ref.grade} {ref.subject}</p>
                      <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                        <div>평균 점수: {ref.avgScore}점</div>
                        <div>표준편차: {ref.standardDeviation}</div>
                        <div>난이도: {ref.difficulty}</div>
                        <div>학생 수: {ref.studentCount}명</div>
                      </div>
                    </div>
                    <Button size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      상세보기
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReferenceAssignments;
