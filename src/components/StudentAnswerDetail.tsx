import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Award } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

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

interface StudentAnswerDetailProps {
  student: Student;
  allKeywords: string[];
}

const StudentAnswerDetail = ({ student, allKeywords }: StudentAnswerDetailProps) => {
  // 키워드를 하이라이트하는 함수
  const highlightKeywords = (text: string, keywords: string[]) => {
    if (!keywords.length) return text;
    
    const regex = new RegExp(`(${keywords.join('|')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => {
      if (keywords.some(keyword => keyword.toLowerCase() === part.toLowerCase())) {
        return (
          <span 
            key={index} 
            className="bg-yellow-200 dark:bg-yellow-500/30 px-1 rounded font-medium border border-yellow-300 dark:border-yellow-500"
            style={{ backgroundColor: 'hsl(var(--primary) / 0.2)', padding: '2px 4px' }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const highlightedAnswer = highlightKeywords(student.answer, student.foundKeywords);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{student.name}</span>
          <Badge variant="default" className="text-lg px-4 py-1">
            {student.finalScore}점
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 3가지 점수 축 */}
        <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">세부 점수</h3>
          </div>
          
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">키워드 점수</span>
                <span className="text-sm font-bold text-foreground">{student.keywordScore}점</span>
              </div>
              <Progress value={(student.keywordScore / 12) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">학생 응답에 포함된 키워드 개수</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">표현 점수</span>
                <span className="text-sm font-bold text-foreground">{student.expressionScore}점</span>
              </div>
              <Progress value={(student.expressionScore / 10) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">과목별 자주 쓰이는 단어 사용</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">논리 점수</span>
                <span className="text-sm font-bold text-foreground">{student.logicScore}점</span>
              </div>
              <Progress value={(student.logicScore / 10) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">교사 설정 논리 구조 반영도</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3 text-foreground">학생 답안</h3>
          <div className="p-4 bg-muted/30 rounded-lg">
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {highlightedAnswer}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              찾은 키워드
            </h3>
            <div className="flex flex-wrap gap-2">
              {student.foundKeywords.map((keyword, idx) => (
                <Badge key={idx} variant="default">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
              <XCircle className="w-4 h-4 text-destructive" />
              빠진 키워드
            </h3>
            <div className="flex flex-wrap gap-2">
              {student.missingKeywords.map((keyword, idx) => (
                <Badge key={idx} variant="outline" className="text-muted-foreground">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudentAnswerDetail;
