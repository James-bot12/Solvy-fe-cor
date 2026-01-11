
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface GradingRubricProps {
  assignmentTitle: string;
  keywords: string[];
  keywordScores?: { [key: string]: number };
}

const GradingRubric = ({ assignmentTitle, keywords, keywordScores = {} }: GradingRubricProps) => {
  // 키워드를 점수별로 그룹화
  const keywordsByScore = keywords.reduce((acc, keyword) => {
    const score = keywordScores[keyword] || 1;
    if (!acc[score]) {
      acc[score] = [];
    }
    acc[score].push(keyword);
    return acc;
  }, {} as { [score: number]: string[] });

  // 점수 구간별 설명 생성
  const generateScoreDescription = (scoreRange: string, targetScore: number) => {
    const relevantKeywords = Object.entries(keywordsByScore)
      .filter(([score]) => Number(score) >= targetScore)
      .flatMap(([, keywords]) => keywords);
    
    if (relevantKeywords.length === 0) return '해당 없음';
    
    const keywordText = relevantKeywords.slice(0, 3).join(', ');
    const additional = relevantKeywords.length > 3 ? ` 등 ${relevantKeywords.length}개` : '';
    
    return `${keywordText}${additional} 키워드를 포함하고 개념 간 관계를 명확히 설명`;
  };

  const rubricData = [
    {
      criteria: '키워드 활용도',
      excellent: generateScoreDescription('90-100점', 3),
      good: generateScoreDescription('80-89점', 2),
      satisfactory: generateScoreDescription('70-79점', 1),
      poor: '핵심 키워드 누락 또는 부적절한 사용'
    },
    {
      criteria: '개념 이해도',
      excellent: '모든 핵심 개념을 정확히 이해하고 설명함',
      good: '대부분의 개념을 이해하나 일부 미흡',
      satisfactory: '기본적인 개념은 이해하나 세부사항 부족',
      poor: '개념 이해가 부족하거나 오류가 많음'
    },
    {
      criteria: '논리적 서술',
      excellent: '체계적이고 논리적인 흐름으로 서술',
      good: '대체로 논리적이나 일부 개선 필요',
      satisfactory: '기본적인 논리 구조는 갖추었으나 미흡',
      poor: '논리적 흐름이 부족하거나 일관성 없음'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{assignmentTitle} - 채점 루브릭</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 p-3 text-left font-medium">평가 기준</th>
                <th className="border border-gray-300 p-3 text-center font-medium text-green-600">
                  우수 (90-100점)
                </th>
                <th className="border border-gray-300 p-3 text-center font-medium text-blue-600">
                  양호 (80-89점)
                </th>
                <th className="border border-gray-300 p-3 text-center font-medium text-yellow-600">
                  보통 (70-79점)
                </th>
                <th className="border border-gray-300 p-3 text-center font-medium text-red-600">
                  미흡 (70점 미만)
                </th>
              </tr>
            </thead>
            <tbody>
              {rubricData.map((row, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                  <td className="border border-gray-300 p-3 font-medium">{row.criteria}</td>
                  <td className="border border-gray-300 p-3 text-sm">{row.excellent}</td>
                  <td className="border border-gray-300 p-3 text-sm">{row.good}</td>
                  <td className="border border-gray-300 p-3 text-sm">{row.satisfactory}</td>
                  <td className="border border-gray-300 p-3 text-sm">{row.poor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* 키워드별 배점 표시 */}
        <div className="mt-6">
          <h4 className="font-medium text-gray-800 mb-3">키워드별 배점</h4>
          <div className="space-y-2">
            {Object.entries(keywordsByScore)
              .sort(([a], [b]) => Number(b) - Number(a))
              .map(([score, keywordList]) => (
                <div key={score} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="font-bold text-lg text-blue-600">{score}점</span>
                  <div className="flex flex-wrap gap-2">
                    {keywordList.map((keyword) => (
                      <span key={keyword} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GradingRubric;
