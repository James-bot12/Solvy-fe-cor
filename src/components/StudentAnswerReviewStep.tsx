import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, AlertCircle, FileText, Users } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface StudentAnswerReviewStepProps {
  parsedData: any;
  onNext: () => void;
  onBack: () => void;
}

const StudentAnswerReviewStep = ({ parsedData, onNext, onBack }: StudentAnswerReviewStepProps) => {
  const [selectedQuestion, setSelectedQuestion] = useState(0);
  const [editedAnswers, setEditedAnswers] = useState<{ [key: string]: string }>({});

  if (!parsedData || !parsedData.questions || !parsedData.students) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
          <p className="text-muted-foreground">답안 데이터를 불러올 수 없습니다.</p>
          <Button onClick={onBack} className="mt-4">이전으로</Button>
        </CardContent>
      </Card>
    );
  }

  const { questions, students } = parsedData;

  const handleAnswerEdit = (studentCode: string, qIndex: number, value: string) => {
    const key = `${studentCode}-${qIndex}`;
    setEditedAnswers(prev => ({ ...prev, [key]: value }));
  };

  const getAnswer = (student: any, qIndex: number) => {
    const key = `${student.code || student.id}-${qIndex}`;
    return editedAnswers[key] ?? student.answers?.[qIndex] ?? '';
  };

  return (
    <div className="grid grid-cols-[200px_1fr] gap-6">
      {/* 좌측 문항 네비게이션 */}
      <Card className="h-fit sticky top-4">
        <CardHeader>
          <CardTitle className="text-sm">문항 목록</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {questions.map((_: any, qIndex: number) => (
            <Button
              key={qIndex}
              variant={selectedQuestion === qIndex ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setSelectedQuestion(qIndex)}
            >
              문항 {qIndex + 1}
            </Button>
          ))}
          
          <div className="pt-4 mt-4 border-t space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileText className="w-3 h-3" />
              <span>총 {questions.length}문항</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="w-3 h-3" />
              <span>총 {students.length}명</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 우측 답안 표시 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            답안 검수 - 문항 {selectedQuestion + 1}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            학생 답안을 클릭하여 수정할 수 있습니다
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 bg-primary/5 rounded-lg border-l-4 border-primary">
            <h3 className="font-semibold text-foreground mb-2">문항 {selectedQuestion + 1}</h3>
            <p className="text-sm text-muted-foreground">{questions[selectedQuestion]}</p>
          </div>

          <ScrollArea className="h-[500px] w-full">
            <div className="space-y-4 pr-4">
              {students.map((student: any, sIndex: number) => (
                <div key={sIndex} className="p-4 bg-muted/20 rounded-lg space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-primary">
                      {student.code || student.id || `학생 ${sIndex + 1}`}
                    </span>
                  </div>
                  <Textarea
                    value={getAnswer(student, selectedQuestion)}
                    onChange={(e) => handleAnswerEdit(student.code || student.id, selectedQuestion, e.target.value)}
                    className="min-h-[80px] resize-none"
                    placeholder="답안 없음"
                  />
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onBack}>
              이전
            </Button>
            <Button onClick={onNext}>
              다음: 키워드 분류
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentAnswerReviewStep;
