
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Download, ExternalLink, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LearningMaterial {
  id: string;
  title: string;
  type: 'worksheet' | 'video' | 'article' | 'quiz';
  difficulty: 'basic' | 'intermediate' | 'advanced';
  keywords: string[];
  description: string;
  url?: string;
}

interface AdditionalLearningMaterialsProps {
  studentId: string;
  studentName: string;
  missingKeywords: string[];
  foundKeywords: string[];
}

const AdditionalLearningMaterials = ({ 
  studentId, 
  studentName, 
  missingKeywords, 
  foundKeywords 
}: AdditionalLearningMaterialsProps) => {
  const { toast } = useToast();
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);

  // 예시 학습 자료 DB (실제로는 외부 DB에서 가져옴)
  const learningMaterials: LearningMaterial[] = [
    {
      id: '1',
      title: '유전자와 DNA의 관계 이해하기',
      type: 'worksheet',
      difficulty: 'basic',
      keywords: ['유전자', 'DNA'],
      description: '유전자와 DNA의 기본 개념과 관계를 학습할 수 있는 워크시트',
      url: '/materials/gene-dna-worksheet.pdf'
    },
    {
      id: '2',
      title: '염색체 구조와 기능',
      type: 'video',
      difficulty: 'intermediate',
      keywords: ['염색체', '핵'],
      description: '염색체의 구조와 기능에 대한 상세한 설명 영상',
      url: 'https://example.com/chromosome-video'
    },
    {
      id: '3',
      title: '세포 소기관의 역할',
      type: 'article',
      difficulty: 'basic',
      keywords: ['미토콘드리아', '리보솜', '세포막'],
      description: '세포 내 소기관들의 구체적인 역할과 기능에 대한 읽기 자료',
    },
    {
      id: '4',
      title: '유전 개념 종합 퀴즈',
      type: 'quiz',
      difficulty: 'intermediate',
      keywords: ['유전자', 'DNA', '염색체'],
      description: '유전 관련 개념을 종합적으로 확인할 수 있는 퀴즈',
    },
    {
      id: '5',
      title: '세포막의 구조와 기능 심화학습',
      type: 'worksheet',
      difficulty: 'advanced',
      keywords: ['세포막'],
      description: '세포막의 구조와 투과성에 대한 심화 학습 자료',
    }
  ];

  // 누락된 키워드를 기반으로 추천 학습 자료 필터링
  const recommendedMaterials = learningMaterials.filter(material =>
    material.keywords.some(keyword => missingKeywords.includes(keyword))
  );

  // 복습용 학습 자료 (이미 알고 있는 키워드 기반)
  const reviewMaterials = learningMaterials.filter(material =>
    material.keywords.some(keyword => foundKeywords.includes(keyword)) &&
    material.difficulty === 'advanced'
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'worksheet': return '📄';
      case 'video': return '🎥';
      case 'article': return '📖';
      case 'quiz': return '❓';
      default: return '📚';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'basic': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleMaterialSelect = (materialId: string) => {
    setSelectedMaterials(prev => 
      prev.includes(materialId) 
        ? prev.filter(id => id !== materialId)
        : [...prev, materialId]
    );
  };

  const handleAssignMaterials = () => {
    toast({
      title: "학습 자료 할당 완료",
      description: `${studentName}에게 ${selectedMaterials.length}개의 학습 자료가 할당되었습니다.`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          {studentName} - 추가 학습 자료
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 보완 학습 자료 */}
        <div>
          <h4 className="font-medium mb-3 text-orange-600">보완 학습 자료</h4>
          <p className="text-sm text-gray-600 mb-4">
            누락된 키워드: {missingKeywords.join(', ')}
          </p>
          <div className="space-y-3">
            {recommendedMaterials.map((material) => (
              <div
                key={material.id}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedMaterials.includes(material.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleMaterialSelect(material.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(material.type)}</span>
                    <h5 className="font-medium">{material.title}</h5>
                  </div>
                  <Badge className={getDifficultyColor(material.difficulty)}>
                    {material.difficulty}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-2">{material.description}</p>
                <div className="flex flex-wrap gap-1">
                  {material.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className={`px-2 py-1 rounded text-xs ${
                        missingKeywords.includes(keyword)
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                {material.url && (
                  <div className="mt-2">
                    <Button size="sm" variant="outline">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      자료 보기
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 심화 학습 자료 */}
        {reviewMaterials.length > 0 && (
          <div>
            <h4 className="font-medium mb-3 text-blue-600">심화 학습 자료</h4>
            <p className="text-sm text-gray-600 mb-4">
              이해한 개념을 더 깊이 학습할 수 있는 자료
            </p>
            <div className="space-y-3">
              {reviewMaterials.map((material) => (
                <div
                  key={material.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedMaterials.includes(material.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleMaterialSelect(material.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getTypeIcon(material.type)}</span>
                      <h5 className="font-medium">{material.title}</h5>
                    </div>
                    <Badge className={getDifficultyColor(material.difficulty)}>
                      {material.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{material.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <span className="text-sm text-gray-600">
            {selectedMaterials.length}개 자료 선택됨
          </span>
          <Button 
            onClick={handleAssignMaterials}
            disabled={selectedMaterials.length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            학습 자료 할당
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdditionalLearningMaterials;
