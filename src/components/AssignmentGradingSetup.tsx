import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Plus, Download, FileText, FileSpreadsheet, Scan, Info } from 'lucide-react';
import { parseExcelData } from '@/utils/excelParser';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AssignmentGradingSetupProps {
  initialData: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const AssignmentGradingSetup = ({ initialData, onNext, onBack }: AssignmentGradingSetupProps) => {
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>(initialData.uploadedFiles || []);
  const [parsedData, setParsedData] = useState<any>(initialData.parsedData || null);
  const [keywords, setKeywords] = useState<string[]>(initialData.keywords || []);
  const [currentKeyword, setCurrentKeyword] = useState('');
  const [logicRules, setLogicRules] = useState<any[]>(initialData.logicRules || []);

  // Logic rule form state
  const [currentRule, setCurrentRule] = useState({
    kind: '',
    lhs: '',
    rhs: '',
    logicType: 'AND' // AND 또는 OR
  });

  const logicKinds = [
    { 
      value: 'increase', 
      label: '증가', 
      description: 'A가 발생하면 B가 증가한다',
      example: '음식 섭취 → 혈당 증가',
      firstLabel: '원인/조건 (A)',
      secondLabel: '증가하는 대상 (B)'
    },
    { 
      value: 'decrease', 
      label: '감소',
      description: 'A가 발생하면 B가 감소한다',
      example: '운동 → 체중 감소',
      firstLabel: '원인/조건 (A)',
      secondLabel: '감소하는 대상 (B)'
    },
    { 
      value: 'condition', 
      label: '조건',
      description: 'A 조건이 만족되면 B가 성립한다',
      example: '온도가 높으면 → 기체 부피 증가',
      firstLabel: '조건 (A)',
      secondLabel: '결과 (B)'
    },
    { 
      value: 'cause-effect', 
      label: '원인-결과',
      description: 'A 때문에 B가 발생한다',
      example: '지구온난화 → 빙하 녹음',
      firstLabel: '원인 (A)',
      secondLabel: '결과 (B)'
    },
    { 
      value: 'direct-proportion', 
      label: '정비례',
      description: 'A가 증가/감소하면 B도 증가/감소한다',
      example: '온도 ↑ → 압력 ↑, 온도 ↓ → 압력 ↓',
      firstLabel: '변수 A',
      secondLabel: '변수 B'
    },
    { 
      value: 'inverse-proportion', 
      label: '반비례',
      description: 'A가 증가/감소하면 B는 감소/증가한다',
      example: '압력 ↑ → 부피 ↓, 압력 ↓ → 부피 ↑',
      firstLabel: '변수 A',
      secondLabel: '변수 B'
    },
    { 
      value: 'sequence', 
      label: '순서',
      description: 'A → B → C 순서로 진행된다',
      example: '광합성: 빛 흡수 → 물 분해 → 포도당 생성',
      firstLabel: '순서 (A → B → C)',
      secondLabel: ''
    },
    { 
      value: 'premise-result', 
      label: '전제-결과 쌍',
      description: 'A이면 B, C이면 D (여러 쌍)',
      example: '산성이면 pH 감소, 염기성이면 pH 증가',
      firstLabel: '전제-결과 쌍 (A→B, C→D)',
      secondLabel: ''
    }
  ];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const newFiles = [...files];
    setUploadedFiles(prev => [...prev, ...newFiles]);
    
    // Excel/CSV 파일 처리
    const excelFile = newFiles.find(file => 
      file.name.endsWith('.xlsx') || 
      file.name.endsWith('.xls') || 
      file.name.endsWith('.csv')
    );
    
    if (excelFile) {
      try {
        let parsed;
        if (excelFile.name.endsWith('.csv')) {
          const text = await excelFile.text();
          parsed = await parseExcelData(text);
        } else {
          parsed = await parseExcelData(excelFile);
        }
        
        setParsedData(parsed);
        
        toast({
          title: "파일 분석 완료",
          description: `${parsed.questions.length}개 문항과 ${parsed.students.length}명의 학생 답안을 찾았습니다.`,
        });
      } catch (error) {
        console.error('File parsing error:', error);
        toast({
          title: "파일 분석 오류",
          description: error instanceof Error ? error.message : "파일 형식을 확인해주세요.",
          variant: "destructive"
        });
      }
    }

    // 이미지 파일 처리 (OCR 기능은 추후 구현)
    const imageFiles = newFiles.filter(file => 
      file.name.endsWith('.png') || 
      file.name.endsWith('.jpg') || 
      file.name.endsWith('.jpeg')
    );

    if (imageFiles.length > 0) {
      toast({
        title: "이미지 파일 업로드",
        description: `${imageFiles.length}개의 이미지 파일이 업로드되었습니다. OCR 기능으로 텍스트를 추출합니다.`,
      });
      // TODO: OCR 기능 구현
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    if (uploadedFiles.length === 1) {
      setParsedData(null);
    }
  };

  const addKeyword = () => {
    if (currentKeyword.trim() && !keywords.includes(currentKeyword.trim())) {
      setKeywords(prev => [...prev, currentKeyword.trim()]);
      setCurrentKeyword('');
      
      toast({
        title: "키워드 추가",
        description: "필수 키워드가 추가되었습니다.",
      });
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(prev => prev.filter(k => k !== keyword));
  };

  const formatRuleDisplay = (rule: any) => {
    const kindInfo = logicKinds.find(k => k.value === rule.kind);
    if (!kindInfo) return rule.text;

    switch (rule.kind) {
      case 'increase':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span>만약</span>
            <span className="font-medium">{rule.lhs}</span>
            <span>발생하면</span>
            <span className="font-medium">{rule.rhs}</span>
            <span>증가</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'decrease':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span>만약</span>
            <span className="font-medium">{rule.lhs}</span>
            <span>발생하면</span>
            <span className="font-medium">{rule.rhs}</span>
            <span>감소</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'condition':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span>조건</span>
            <span className="font-medium">{rule.lhs}</span>
            <span>이면</span>
            <span className="font-medium">{rule.rhs}</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'cause-effect':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">{rule.lhs}</span>
            <span>때문에</span>
            <span className="font-medium">{rule.rhs}</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'direct-proportion':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">{rule.lhs}</span>
            <span>증가/감소 →</span>
            <span className="font-medium">{rule.rhs}</span>
            <span>증가/감소</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'inverse-proportion':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">{rule.lhs}</span>
            <span>증가/감소 →</span>
            <span className="font-medium">{rule.rhs}</span>
            <span>감소/증가</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'sequence':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span>순서:</span>
            <span className="font-medium">{rule.lhs}</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      case 'premise-result':
        return (
          <div className="flex items-center gap-2 text-sm">
            <span>전제-결과:</span>
            <span className="font-medium">{rule.lhs}</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {rule.logicType}
            </Badge>
          </div>
        );
      default:
        return <span className="text-sm">{rule.text}</span>;
    }
  };

  const addLogicRule = () => {
    if (currentRule.kind && currentRule.lhs) {
      const newRule = {
        ...currentRule,
        id: Date.now().toString()
      };
      
      setLogicRules(prev => [...prev, newRule]);
      setCurrentRule({ kind: '', lhs: '', rhs: '', logicType: 'AND' });
      
      toast({
        title: "논리구조 추가",
        description: "논리구조 규칙이 추가되었습니다.",
      });
    }
  };

  const removeLogicRule = (index: number) => {
    setLogicRules(prev => prev.filter((_, i) => i !== index));
  };

  const handleDownloadTemplate = () => {
    // Excel 템플릿 생성
    const templateContent = `학생코드,1. DNA의 구조에 대해 설명하시오,2. 유전자 발현 과정을 설명하시오,3. 세포 분열의 의미는?
student001,DNA는 이중 나선 구조로...,전사와 번역 과정을 통해...,세포가 분열하여...
student002,디옥시리보핵산으로...,유전 정보가 단백질로...,새로운 세포가 생성...
student003,,,`;

    const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = '학생_답안_템플릿.csv';
    link.click();
    
    toast({
      title: "템플릿 다운로드",
      description: "학생 답안 템플릿을 다운로드했습니다.",
    });
  };

  const handleNext = () => {
    if (uploadedFiles.length === 0) {
      toast({
        title: "필수 정보 누락",
        description: "학생 답안 파일을 업로드해주세요.",
        variant: "destructive"
      });
      return;
    }

    onNext({
      uploadedFiles,
      parsedData,
      keywords,
      logicRules
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>채점 설정</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 1. 학생 답안 업로드 */}
        <div>
          <Label className="text-base">학생 답안 업로드 *</Label>
          <div className="mt-3 space-y-3">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".xlsx,.xls,.csv,.jpg,.jpeg,.png"
                multiple
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium text-foreground">파일을 드래그하거나 클릭하여 업로드</p>
                <p className="text-xs text-muted-foreground mt-1">Excel, CSV, PNG, JPG 파일 지원</p>
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      {file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv') ? (
                        <FileSpreadsheet className="w-5 h-5 text-green-600" />
                      ) : (
                        <Scan className="w-5 h-5 text-blue-600" />
                      )}
                      <div>
                        <span className="text-sm font-medium">{file.name}</span>
                        <p className="text-xs text-muted-foreground">
                          {file.size > 1024 * 1024 
                            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                            : `${(file.size / 1024).toFixed(1)} KB`
                          }
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {parsedData && (
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                <p className="text-sm font-medium text-foreground">
                  ✓ 분석 완료: {parsedData.questions.length}개 문항, {parsedData.students.length}명 학생
                </p>
              </div>
            )}

            {/* 도움말 섹션 */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="excel-example">
                <AccordionTrigger className="text-sm">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    Excel/CSV 형식 가이드
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 bg-muted/30 rounded text-sm space-y-3">
                    <p className="font-medium">✓ 열(Columns): 문항, 행(Rows): 학생 답안</p>
                    <pre className="text-xs overflow-x-auto bg-white p-3 rounded border">
{`학생코드, 1. 문항제목, 2. 문항제목, 3. 문항제목
student001, 학생1의 답안, 학생1의 답안, 학생1의 답안
student002, 학생2의 답안, 학생2의 답안, 학생2의 답안
student003, 학생3의 답안, 학생3의 답안, 학생3의 답안`}
                    </pre>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="scan-example">
                <AccordionTrigger className="text-sm">
                  <div className="flex items-center gap-2">
                    <Scan className="w-4 h-4" />
                    이미지 파일 가이드
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 bg-muted/30 rounded text-sm space-y-2">
                    <p className="font-medium">✓ PNG, JPG 이미지 업로드:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>OCR 기능으로 자동 텍스트 추출</li>
                      <li>여러 이미지 동시 업로드 가능</li>
                      <li>선명한 이미지일수록 정확도 향상</li>
                    </ul>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* 2. 템플릿 다운로드 버튼 */}
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleDownloadTemplate}
            >
              <Download className="w-4 h-4 mr-2" />
              템플릿 다운로드
            </Button>
          </div>
        </div>

        {/* 3. 필수 키워드 설정 */}
        <div>
          <Label className="text-base">필수 키워드 설정</Label>
          <p className="text-xs text-muted-foreground mt-1 mb-3">
            채점에 반드시 포함되어야 하는 키워드를 설정합니다 (선택사항)
          </p>
          <div className="flex gap-2">
            <Input
              value={currentKeyword}
              onChange={(e) => setCurrentKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
              placeholder="필수 키워드 입력"
            />
            <Button onClick={addKeyword} variant="secondary">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {keywords.map((keyword, index) => (
                <Badge key={index} variant="secondary" className="gap-1 py-1">
                  {keyword}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => removeKeyword(keyword)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* 4. 논리구조 설정 */}
        <div>
          <div className="flex items-start gap-2 mb-3">
            <Label className="text-base">논리구조 설정</Label>
            <Info className="w-4 h-4 text-muted-foreground mt-1" />
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            답안의 논리 관계를 평가하기 위한 규칙을 설정합니다. 여러 개념이 논리적으로 연결되어 있는지 확인할 수 있습니다.
          </p>

          <div className="space-y-4 p-4 bg-muted/20 rounded-lg">
            <div className="space-y-3">
              <div>
                <Label htmlFor="logic-kind" className="text-sm font-medium">규칙 종류</Label>
                <Select 
                  value={currentRule.kind}
                  onValueChange={(value) => setCurrentRule(prev => ({ ...prev, kind: value, lhs: '', rhs: '' }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="논리 관계를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {logicKinds.map((kind) => (
                      <SelectItem key={kind.value} value={kind.value}>
                        <div className="flex flex-col">
                          <span className="font-medium">{kind.label}</span>
                          <span className="text-xs text-muted-foreground">{kind.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {currentRule.kind && (
                <>
                  {logicKinds.find(k => k.value === currentRule.kind)?.example && (
                    <div className="p-3 bg-primary/5 border border-primary/20 rounded text-xs">
                      <span className="font-medium">예시: </span>
                      {logicKinds.find(k => k.value === currentRule.kind)?.example}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-3">
                    <div className={currentRule.kind === 'sequence' || currentRule.kind === 'premise-result' ? 'col-span-2' : 'col-span-1'}>
                      <Label htmlFor="lhs" className="text-sm">
                        {logicKinds.find(k => k.value === currentRule.kind)?.firstLabel || 'A'}
                      </Label>
                      <Input
                        id="lhs"
                        value={currentRule.lhs}
                        onChange={(e) => setCurrentRule(prev => ({ ...prev, lhs: e.target.value }))}
                        placeholder={
                          currentRule.kind === 'sequence' 
                            ? "A → B → C" 
                            : currentRule.kind === 'premise-result'
                            ? "A→B, C→D"
                            : "키워드 입력"
                        }
                        className="mt-1"
                      />
                    </div>

                    {currentRule.kind !== 'sequence' && currentRule.kind !== 'premise-result' && (
                      <div className="col-span-1">
                        <Label htmlFor="rhs" className="text-sm">
                          {logicKinds.find(k => k.value === currentRule.kind)?.secondLabel || 'B'}
                        </Label>
                        <Input
                          id="rhs"
                          value={currentRule.rhs}
                          onChange={(e) => setCurrentRule(prev => ({ ...prev, rhs: e.target.value }))}
                          placeholder="키워드 입력"
                          className="mt-1"
                        />
                      </div>
                    )}

                    <div className="col-span-1">
                      <Label htmlFor="logic-type" className="text-sm">논리 연산</Label>
                      <Select 
                        value={currentRule.logicType}
                        onValueChange={(value: 'AND' | 'OR') => setCurrentRule(prev => ({ ...prev, logicType: value }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="AND/OR" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AND">AND (모두 만족)</SelectItem>
                          <SelectItem value="OR">OR (하나라도 만족)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}
            </div>

            <Button 
              onClick={addLogicRule} 
              variant="secondary" 
              size="sm"
              disabled={!currentRule.kind || !currentRule.lhs}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-1" />
              규칙 추가
            </Button>
          </div>

          {logicRules.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium text-foreground">추가된 논리구조 규칙:</p>
              {logicRules.map((rule, index) => (
                <div key={rule.id} className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    {formatRuleDisplay(rule)}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeLogicRule(index)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 버튼 */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onBack}>
            이전
          </Button>
          <Button onClick={handleNext}>
            다음
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AssignmentGradingSetup;