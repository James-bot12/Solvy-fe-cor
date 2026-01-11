
import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Plus, Eye, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface KeywordGroup {
  id: string;
  title: string;
  keywords: string[];
}

interface KeywordClassificationProps {
  initialKeywords: string[];
  onConfirm: (groups: KeywordGroup[]) => void;
  onCancel: () => void;
}

const KeywordClassification = ({ initialKeywords, onConfirm, onCancel }: KeywordClassificationProps) => {
  const { toast } = useToast();
  const [groups, setGroups] = useState<KeywordGroup[]>([
    { id: 'genetics', title: '유전학', keywords: ['유전자', '염색체', 'DNA'] },
    { id: 'cell', title: '세포학', keywords: ['핵', '리보솜', '미토콘드리아'] },
    { id: 'ungrouped', title: '미분류', keywords: initialKeywords }
  ]);
  const [trashedKeywords, setTrashedKeywords] = useState<string[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [showNewGroupInput, setShowNewGroupInput] = useState(false);
  const [selectedTrashedKeywords, setSelectedTrashedKeywords] = useState<string[]>([]);
  const [showTrashDialog, setShowTrashDialog] = useState(false);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) {
      // 같은 그룹 내에서 순서 변경
      const groupIndex = groups.findIndex(g => g.id === source.droppableId);
      const newKeywords = Array.from(groups[groupIndex].keywords);
      const [removed] = newKeywords.splice(source.index, 1);
      newKeywords.splice(destination.index, 0, removed);

      const newGroups = [...groups];
      newGroups[groupIndex] = { ...newGroups[groupIndex], keywords: newKeywords };
      setGroups(newGroups);
    } else {
      // 다른 그룹으로 이동
      const sourceGroupIndex = groups.findIndex(g => g.id === source.droppableId);
      const destGroupIndex = groups.findIndex(g => g.id === destination.droppableId);

      if (destination.droppableId === 'trash') {
        // 휴지통으로 이동 (삭제)
        const newGroups = [...groups];
        newGroups[sourceGroupIndex].keywords.splice(source.index, 1);
        setGroups(newGroups);
        setTrashedKeywords(prev => [...prev, draggableId]);
        toast({
          title: "키워드 삭제",
          description: `'${draggableId}' 키워드가 휴지통으로 이동되었습니다.`,
        });
        return;
      }

      const sourceKeywords = Array.from(groups[sourceGroupIndex].keywords);
      const destKeywords = Array.from(groups[destGroupIndex].keywords);
      const [removed] = sourceKeywords.splice(source.index, 1);
      destKeywords.splice(destination.index, 0, removed);

      const newGroups = [...groups];
      newGroups[sourceGroupIndex] = { ...newGroups[sourceGroupIndex], keywords: sourceKeywords };
      newGroups[destGroupIndex] = { ...newGroups[destGroupIndex], keywords: destKeywords };
      setGroups(newGroups);
    }
  };

  const createNewGroup = () => {
    if (!newGroupName.trim()) return;

    const newGroup: KeywordGroup = {
      id: `group-${Date.now()}`,
      title: newGroupName,
      keywords: []
    };

    setGroups([...groups, newGroup]);
    setNewGroupName('');
    setShowNewGroupInput(false);
    toast({
      title: "새 그룹 생성",
      description: `'${newGroupName}' 그룹이 생성되었습니다.`,
    });
  };

  const handleTrashKeywordSelect = (keyword: string) => {
    setSelectedTrashedKeywords(prev => 
      prev.includes(keyword) 
        ? prev.filter(k => k !== keyword)
        : [...prev, keyword]
    );
  };

  const restoreSelectedKeywords = () => {
    if (selectedTrashedKeywords.length === 0) return;

    const ungroupedIndex = groups.findIndex(g => g.id === 'ungrouped');
    const newGroups = [...groups];
    newGroups[ungroupedIndex] = {
      ...newGroups[ungroupedIndex],
      keywords: [...newGroups[ungroupedIndex].keywords, ...selectedTrashedKeywords]
    };

    setGroups(newGroups);
    setTrashedKeywords(prev => prev.filter(k => !selectedTrashedKeywords.includes(k)));
    setSelectedTrashedKeywords([]);
    setShowTrashDialog(false);

    toast({
      title: "키워드 복원",
      description: `${selectedTrashedKeywords.length}개의 키워드가 미분류로 복원되었습니다.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">키워드 분류</h2>
        <div className="flex gap-2">
          <Dialog open={showTrashDialog} onOpenChange={setShowTrashDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                휴지통 확인 ({trashedKeywords.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>휴지통 키워드</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {trashedKeywords.length === 0 ? (
                  <p className="text-gray-500">휴지통이 비어있습니다.</p>
                ) : (
                  <>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {trashedKeywords.map((keyword) => (
                        <div
                          key={keyword}
                          onClick={() => handleTrashKeywordSelect(keyword)}
                          className={`p-2 border rounded cursor-pointer transition-colors ${
                            selectedTrashedKeywords.includes(keyword)
                              ? 'bg-blue-50 border-blue-300'
                              : 'bg-gray-50 hover:bg-gray-100'
                          }`}
                        >
                          {keyword}
                        </div>
                      ))}
                    </div>
                    <Button 
                      onClick={restoreSelectedKeywords}
                      disabled={selectedTrashedKeywords.length === 0}
                      className="w-full"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      선택한 키워드 복원 ({selectedTrashedKeywords.length})
                    </Button>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={onCancel} variant="outline">취소</Button>
          <Button onClick={() => onConfirm(groups)}>분류 완료</Button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => (
            <Card key={group.id}>
              <CardHeader>
                <CardTitle className="text-lg">{group.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <Droppable droppableId={group.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-24 p-2 border-2 border-dashed rounded-lg ${
                        snapshot.isDraggingOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
                      }`}
                    >
                      {group.keywords.map((keyword, index) => (
                        <Draggable key={keyword} draggableId={keyword} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`p-2 mb-2 border rounded shadow-sm cursor-move ${
                                snapshot.isDragging ? 'shadow-lg' : ''
                              } bg-white border-gray-300`}
                            >
                              {keyword}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </CardContent>
            </Card>
          ))}

          {/* 새 그룹 추가 */}
          <Card>
            <CardContent className="p-4">
              {showNewGroupInput ? (
                <div className="space-y-2">
                  <Input
                    placeholder="그룹 이름 입력"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && createNewGroup()}
                  />
                  <div className="flex gap-2">
                    <Button onClick={createNewGroup} size="sm">추가</Button>
                    <Button onClick={() => setShowNewGroupInput(false)} variant="outline" size="sm">취소</Button>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={() => setShowNewGroupInput(true)}
                  variant="outline"
                  className="w-full h-24 border-dashed"
                >
                  <Plus className="w-6 h-6 mr-2" />
                  새 그룹 추가
                </Button>
              )}
            </CardContent>
          </Card>

          {/* 휴지통 */}
          <Card>
            <CardContent className="p-4">
              <Droppable droppableId="trash">
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`h-24 flex items-center justify-center border-2 border-dashed rounded-lg ${
                      snapshot.isDraggingOver ? 'border-red-400 bg-red-50' : 'border-gray-300'
                    }`}
                  >
                    <div className="text-center text-gray-500">
                      <Trash2 className="w-8 h-8 mx-auto mb-1" />
                      <span className="text-sm">휴지통 ({trashedKeywords.length})</span>
                    </div>
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </CardContent>
          </Card>
        </div>
      </DragDropContext>
    </div>
  );
};

export default KeywordClassification;
