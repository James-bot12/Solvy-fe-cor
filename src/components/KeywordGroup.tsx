import React from 'react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, GripVertical } from 'lucide-react';

interface KeywordGroupProps {
  group: {
    id: string;
    name: string;
    keywords: string[];
  };
  index: number;
  onRemoveKeyword: (groupId: string, keyword: string) => void;
  onDeleteGroup: (groupId: string) => void;
}

const KeywordGroup = ({ group, index, onRemoveKeyword, onDeleteGroup }: KeywordGroupProps) => {
  return (
    <Draggable draggableId={group.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`${snapshot.isDragging ? 'opacity-50 shadow-lg' : ''}`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div {...provided.dragHandleProps}>
                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                </div>
                <CardTitle className="text-base">{group.name}</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteGroup(group.id)}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Droppable droppableId={group.id} type="KEYWORD">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[60px] p-3 rounded-lg border-2 border-dashed transition-colors ${
                    snapshot.isDraggingOver
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-muted/30'
                  }`}
                >
                  <div className="flex flex-wrap gap-2">
                    {group.keywords.map((keyword, kIndex) => (
                      <Draggable
                        key={`${group.id}-${keyword}`}
                        draggableId={`${group.id}-${keyword}`}
                        index={kIndex}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <Badge
                              variant="secondary"
                              className={`cursor-move group ${
                                snapshot.isDragging ? 'opacity-50' : ''
                              }`}
                            >
                              {keyword}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveKeyword(group.id, keyword);
                                }}
                                className="ml-1 hover:text-destructive"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </Badge>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export default KeywordGroup;
