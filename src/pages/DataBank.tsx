
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Database, Search, Download, Eye, BookOpen, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const DataBank = () => {
  const { toast } = useToast();
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'data' | 'assignments'>('data');

  const grades = ['중1', '중2', '중3', '고1', '고2', '고3'];
  const subjects = ['국어', '수학', '영어', '과학', '사회', '역사'];
  
  const units = {
    '과학': ['유전과 진화', '물질의 구조', '지구와 우주', '에너지와 환경'],
    '수학': ['방정식', '함수', '기하', '확률과 통계'],
    '국어': ['문학', '독서', '화법과 작문', '언어와 매체']
  };

  const sampleData = [
    {
      id: 1,
      title: '유전과 진화 - 핵심 키워드 데이터셋',
      type: 'keywords',
      grade: '중3',
      subject: '과학',
      unit: '유전과 진화',
      description: '유전과 진화 단원의 핵심 키워드 및 평가 기준',
      downloadCount: 45,
      lastUpdated: '2024-06-20'
    },
    {
      id: 2,
      title: '유전과 진화 - 학생 응답 패턴 분석',
      type: 'analysis',
      grade: '중3',
      subject: '과학',
      unit: '유전과 진화',
      description: '학생들의 일반적인 응답 패턴과 오개념 분석 자료',
      downloadCount: 32,
      lastUpdated: '2024-06-18'
    },
    {
      id: 3,
      title: '방정식 - 단계별 평가 루브릭',
      type: 'rubric',
      grade: '중2',
      subject: '수학',
      unit: '방정식',
      description: '방정식 문제 해결 과정의 단계별 평가 기준',
      downloadCount: 28,
      lastUpdated: '2024-06-15'
    }
  ];

  const sampleAssignments = [
    {
      id: 1,
      title: '유전과 진화 서술형 평가',
      teacher: '김과학',
      school: '○○중학교',
      grade: '중3',
      subject: '과학',
      unit: '유전과 진화',
      students: 28,
      avgScore: 78.5,
      sharedDate: '2024-06-20',
      description: '유전자, DNA, 염색체의 관계를 묻는 서술형 문제'
    },
    {
      id: 2,
      title: '이차방정식 문제해결 과제',
      teacher: '박수학',
      school: '△△고등학교',
      grade: '고1',
      subject: '수학',
      unit: '방정식',
      students: 32,
      avgScore: 82.1,
      sharedDate: '2024-06-18',
      description: '실생활 연계 이차방정식 문제해결 과제'
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'keywords': return '🔑';
      case 'analysis': return '📊';
      case 'rubric': return '📋';
      default: return '📄';
    }
  };

  const filteredData = sampleData.filter(item => {
    const matchesGrade = !selectedGrade || item.grade === selectedGrade;
    const matchesSubject = !selectedSubject || item.subject === selectedSubject;
    const matchesUnit = !selectedUnit || item.unit === selectedUnit;
    const matchesSearch = !searchTerm || item.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGrade && matchesSubject && matchesUnit && matchesSearch;
  });

  const filteredAssignments = sampleAssignments.filter(item => {
    const matchesGrade = !selectedGrade || item.grade === selectedGrade;
    const matchesSubject = !selectedSubject || item.subject === selectedSubject;
    const matchesUnit = !selectedUnit || item.unit === selectedUnit;
    const matchesSearch = !searchTerm || item.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGrade && matchesSubject && matchesUnit && matchesSearch;
  });

  const handleDownload = (id: number, title: string) => {
    toast({
      title: "다운로드 시작",
      description: `${title} 데이터를 다운로드합니다.`,
    });
  };

  const handlePreview = (id: number, title: string) => {
    toast({
      title: "미리보기",
      description: `${title} 데이터를 미리보기합니다.`,
    });
  };

  const handleUseAssignment = (id: number, title: string) => {
    toast({
      title: "과제 참고",
      description: `${title} 과제를 참고하여 새로운 과제를 생성할 수 있습니다.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
          <Database className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">데이터뱅크</h1>
          <p className="text-gray-500">학년별, 과목별 평가 데이터와 다른 선생님들의 과제물을 확인하세요</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab('data')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'data'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          평가 데이터
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'assignments'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          과제물 참고
        </button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">검색 및 필터</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="검색어 입력..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">전체 학년</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedUnit('');
              }}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">전체 과목</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!selectedSubject || !units[selectedSubject as keyof typeof units]}
            >
              <option value="">전체 단원</option>
              {selectedSubject && units[selectedSubject as keyof typeof units]?.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
            <Button onClick={() => {
              setSelectedGrade('');
              setSelectedSubject('');
              setSelectedUnit('');
              setSearchTerm('');
            }}>
              초기화
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {activeTab === 'data' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(item.type)}</span>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{item.grade}</Badge>
                  <Badge variant="outline">{item.subject}</Badge>
                  <Badge variant="outline">{item.unit}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">{item.description}</p>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>다운로드 {item.downloadCount}회</span>
                  <span>{item.lastUpdated}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePreview(item.id, item.title)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    미리보기
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleDownload(item.id, item.title)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    다운로드
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAssignments.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="secondary">{item.grade}</Badge>
                  <Badge variant="outline">{item.subject}</Badge>
                  <Badge variant="outline">{item.unit}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">{item.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{item.teacher} • {item.school}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">참여 학생:</span>
                    <span className="ml-2 font-medium">{item.students}명</span>
                  </div>
                  <div>
                    <span className="text-gray-500">평균 점수:</span>
                    <span className="ml-2 font-medium">{item.avgScore}점</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePreview(item.id, item.title)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    상세보기
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleUseAssignment(item.id, item.title)}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    과제 참고
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {((activeTab === 'data' && filteredData.length === 0) || 
        (activeTab === 'assignments' && filteredAssignments.length === 0)) && (
        <div className="text-center py-12">
          <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">검색 결과가 없습니다</h3>
          <p className="text-gray-500">다른 검색 조건을 시도해보세요</p>
        </div>
      )}
    </div>
  );
};

export default DataBank;
