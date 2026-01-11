import React, { useState } from 'react';
import { DragDropContext, Droppable, DropResult } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tag, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import KeywordGroup from './KeywordGroup';
import QuestionSelector from './QuestionSelector';
import QuestionDisplay from './QuestionDisplay';

interface KeywordClassificationStepProps {
  parsedData: any;
  keywords: string[];
  logicRules: any[];
  onNext: (classifiedData: any) => void;
  onBack: () => void;
}

interface KeywordGroupType {
  id: string;
  name: string;
  keywords: string[];
}

const KeywordClassificationStep = ({ 
  parsedData, 
  keywords, 
  logicRules,
  onNext, 
  onBack 
}: KeywordClassificationStepProps) => {
  const { toast } = useToast();
  
  // 문항 목록 추출
  const questionNumbers = parsedData?.questions ? Object.keys(parsedData.questions).sort() : [];
  const [selectedQuestion, setSelectedQuestion] = useState(questionNumbers[0] || '');
  
  // 각 문항별 키워드 분류 상태 저장
  const [questionKeywordGroups, setQuestionKeywordGroups] = useState<Record<string, KeywordGroupType[]>>(() => {
    const initial: Record<string, KeywordGroupType[]> = {};
    questionNumbers.forEach(qNum => {
      const questionKeywords = parsedData?.questions?.[qNum]?.keywords || [];
      initial[qNum] = [
        {
          id: 'group-1',
          name: '핵심 키워드',
          keywords: []
        },
        {
          id: 'group-2',
          name: '부분 점수',
          keywords: []
        },
        {
          id: 'group-3',
          name: '기타',
          keywords: questionKeywords
        }
      ];
    });
    return initial;
  });
  
  const [questionDeletedKeywords, setQuestionDeletedKeywords] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    questionNumbers.forEach(qNum => {
      initial[qNum] = [];
    });
    return initial;
  });
  
  const keywordGroups = questionKeywordGroups[selectedQuestion] || [];
  const deletedKeywords = questionDeletedKeywords[selectedQuestion] || [];
  
  const [newGroupName, setNewGroupName] = useState('');
  const [showTrash, setShowTrash] = useState(false);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, type } = result;

    if (!destination) return;

    // 휴지통으로 드래그
    if (destination.droppableId === 'trash') {
      const sourceGroup = keywordGroups.find(g => g.id === source.droppableId);
      if (!sourceGroup) return;

      const sourceKeywords = Array.from(sourceGroup.keywords);
      const [movedKeyword] = sourceKeywords.splice(source.index, 1);

      setQuestionDeletedKeywords(prev => ({
        ...prev,
        [selectedQuestion]: [...(prev[selectedQuestion] || []), movedKeyword]
      }));
      setQuestionKeywordGroups(prev => ({
        ...prev,
        [selectedQuestion]: keywordGroups.map(g => 
          g.id === source.droppableId ? { ...g, keywords: sourceKeywords } : g
        )
      }));
      
      toast({
        title: '키워드 삭제',
        description: `"${movedKeyword}"가 삭제되었습니다.`,
      });
      return;
    }

    if (type === 'GROUP') {
      const newGroups = Array.from(keywordGroups);
      const [removed] = newGroups.splice(source.index, 1);
      newGroups.splice(destination.index, 0, removed);
      setQuestionKeywordGroups(prev => ({
        ...prev,
        [selectedQuestion]: newGroups
      }));
      return;
    }

    if (type === 'KEYWORD') {
      const sourceGroupId = source.droppableId;
      const destGroupId = destination.droppableId;

      if (sourceGroupId === destGroupId) {
        const group = keywordGroups.find(g => g.id === sourceGroupId);
        if (!group) return;

        const newKeywords = Array.from(group.keywords);
        const [removed] = newKeywords.splice(source.index, 1);
        newKeywords.splice(destination.index, 0, removed);

        setQuestionKeywordGroups(prev => ({
          ...prev,
          [selectedQuestion]: keywordGroups.map(g =>
            g.id === sourceGroupId ? { ...g, keywords: newKeywords } : g
          )
        }));
      } else {
        const sourceGroup = keywordGroups.find(g => g.id === sourceGroupId);
        const destGroup = keywordGroups.find(g => g.id === destGroupId);

        if (!sourceGroup || !destGroup) return;

        const sourceKeywords = Array.from(sourceGroup.keywords);
        const destKeywords = Array.from(destGroup.keywords);
        const [removed] = sourceKeywords.splice(source.index, 1);
        destKeywords.splice(destination.index, 0, removed);

        setQuestionKeywordGroups(prev => ({
          ...prev,
          [selectedQuestion]: keywordGroups.map(g => {
            if (g.id === sourceGroupId) return { ...g, keywords: sourceKeywords };
            if (g.id === destGroupId) return { ...g, keywords: destKeywords };
            return g;
          })
        }));
      }
    }
  };

  const restoreKeyword = (keyword: string) => {
    setQuestionDeletedKeywords(prev => ({
      ...prev,
      [selectedQuestion]: (prev[selectedQuestion] || []).filter(k => k !== keyword)
    }));
    setQuestionKeywordGroups(prev => ({
      ...prev,
      [selectedQuestion]: keywordGroups.map(g => 
        g.id === 'group-3' ? { ...g, keywords: [...g.keywords, keyword] } : g
      )
    }));
    toast({
      title: '키워드 복구',
      description: `"${keyword}"가 복구되었습니다.`,
    });
  };

  const restoreAllKeywords = () => {
    setQuestionKeywordGroups(prev => ({
      ...prev,
      [selectedQuestion]: keywordGroups.map(g => 
        g.id === 'group-3' ? { ...g, keywords: [...g.keywords, ...deletedKeywords] } : g
      )
    }));
    setQuestionDeletedKeywords(prev => ({
      ...prev,
      [selectedQuestion]: []
    }));
    toast({
      title: '전체 복구',
      description: '모든 삭제된 키워드가 복구되었습니다.',
    });
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) {
      toast({
        title: '그룹명 필요',
        description: '그룹명을 입력해주세요.',
        variant: 'destructive'
      });
      return;
    }

    const newGroup: KeywordGroupType = {
      id: `group-${Date.now()}`,
      name: newGroupName,
      keywords: []
    };

    setQuestionKeywordGroups(prev => ({
      ...prev,
      [selectedQuestion]: [...keywordGroups, newGroup]
    }));
    setNewGroupName('');
    
    toast({
      title: '그룹 추가됨',
      description: `"${newGroupName}" 그룹이 추가되었습니다.`
    });
  };

  const handleDeleteGroup = (groupId: string) => {
    const group = keywordGroups.find(g => g.id === groupId);
    if (group) {
      setQuestionDeletedKeywords(prev => ({
        ...prev,
        [selectedQuestion]: [...(prev[selectedQuestion] || []), ...group.keywords]
      }));
    }
    setQuestionKeywordGroups(prev => ({
      ...prev,
      [selectedQuestion]: keywordGroups.filter(g => g.id !== groupId)
    }));
    
    toast({
      title: '그룹 삭제됨',
      description: '그룹이 삭제되었습니다.'
    });
  };

  const handleRemoveKeyword = (groupId: string, keyword: string) => {
    setQuestionKeywordGroups(prev => ({
      ...prev,
      [selectedQuestion]: keywordGroups.map(g =>
        g.id === groupId
          ? { ...g, keywords: g.keywords.filter(k => k !== keyword) }
          : g
      )
    }));
    setQuestionDeletedKeywords(prev => ({
      ...prev,
      [selectedQuestion]: [...(prev[selectedQuestion] || []), keyword]
    }));
    
    toast({
      title: '키워드 삭제됨',
      description: `"${keyword}" 키워드가 삭제되었습니다.`
    });
  };

  const handleNext = () => {
    // 모든 문항의 키워드 분류를 포함
    const classifiedByQuestion: Record<string, any> = {};
    
    questionNumbers.forEach(qNum => {
      const groups = questionKeywordGroups[qNum] || [];
      const allActiveKeywords = groups.flatMap(g => g.keywords);
      
      classifiedByQuestion[qNum] = {
        keywordGroups: groups,
        allKeywords: allActiveKeywords,
        deletedKeywords: questionDeletedKeywords[qNum] || []
      };
    });
    
    onNext({
      classifiedByQuestion,
      logicRules
    });
  };

  const totalKeywords = keywordGroups.reduce((sum, g) => sum + g.keywords.length, 0);

  const currentQuestion = parsedData?.questions?.[selectedQuestion];

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary" />
            키워드 분류 ({questionNumbers.indexOf(selectedQuestion) + 1} / {questionNumbers.length})
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            각 문항별로 키워드를 그룹화하세요. 유사한 키워드를 드래그하여 그룹으로 묶고, 불필요한 키워드는 휴지통으로 드래그하세요.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 문항 선택 */}
          <QuestionSelector
            questionNumbers={questionNumbers}
            selectedQuestion={selectedQuestion}
            onQuestionSelect={setSelectedQuestion}
          />
          
          {/* 선택된 문항 표시 */}
          {currentQuestion && (
            <QuestionDisplay
              questionNumber={selectedQuestion}
              questionText={currentQuestion.text || currentQuestion.question || '문항 내용이 없습니다.'}
            />
          )}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-sm text-muted-foreground">총 그룹 수</p>
              <p className="text-2xl font-bold text-foreground">{keywordGroups.length}개</p>
            </div>
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-sm text-muted-foreground">총 키워드 수</p>
              <p className="text-2xl font-bold text-foreground">{totalKeywords}개</p>
            </div>
            <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-lg">
              <p className="text-sm text-muted-foreground">삭제된 키워드</p>
              <p className="text-2xl font-bold text-foreground">{deletedKeywords.length}개</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="새 그룹명 입력..."
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddGroup()}
            />
            <Button onClick={handleAddGroup}>
              <Plus className="w-4 h-4 mr-2" />
              그룹 추가
            </Button>
          </div>

          <Droppable droppableId="all-groups" type="GROUP">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="space-y-4"
              >
                {keywordGroups.map((group, index) => (
                  <KeywordGroup
                    key={group.id}
                    group={group}
                    index={index}
                    onRemoveKeyword={handleRemoveKeyword}
                    onDeleteGroup={handleDeleteGroup}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onBack}>
              이전
            </Button>
            <Button onClick={handleNext}>
              다음: 자동 채점
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 고정된 휴지통 - 더 크고 눈에 띄게 */}
      <div className="fixed right-8 bottom-8 z-50">
        <Droppable droppableId="trash">
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="relative"
            >
              <div className={`${snapshot.isDraggingOver ? 'scale-110' : ''} transition-all`}>
                <Button
                  size="lg"
                  variant={snapshot.isDraggingOver ? "destructive" : "default"}
                  className={`w-20 h-20 rounded-full shadow-2xl ${
                    snapshot.isDraggingOver 
                      ? 'bg-destructive hover:bg-destructive' 
                      : 'bg-destructive/80 hover:bg-destructive'
                  }`}
                  onClick={() => setShowTrash(!showTrash)}
                >
                  <Trash2 className="w-8 h-8 text-white" />
                </Button>
              </div>
              
              {deletedKeywords.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-lg border-2 border-background">
                  {deletedKeywords.length}
                </span>
              )}
              
              {!snapshot.isDraggingOver && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium shadow-lg border">
                  여기로 드래그하여 삭제
                </div>
              )}
              
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {/* 삭제된 키워드 목록 */}
        {showTrash && deletedKeywords.length > 0 && (
          <Card className="absolute bottom-20 right-0 w-64 shadow-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">삭제된 키워드</CardTitle>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={restoreAllKeywords}
                >
                  전체 복구
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
              {deletedKeywords.map((keyword, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                >
                  <span className="text-sm">{keyword}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => restoreKeyword(keyword)}
                  >
                    복구
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DragDropContext>
  );
};

export default KeywordClassificationStep;
