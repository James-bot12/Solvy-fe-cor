
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Clock, CheckCircle, FileText, Trash2 } from 'lucide-react';

interface AssignmentCardProps {
  assignment: any;
  onContinue: (assignmentId: string) => void;
  onUpdate?: (assignmentId: string) => void;
  onDelete?: (assignmentId: string) => void;
  isSample?: boolean;
}

const AssignmentCard = ({ assignment, onContinue, onUpdate, onDelete, isSample = false }: AssignmentCardProps) => {
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'completed':
        return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', text: '완료' };
      case 'in-progress':
        return { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100', text: '진행 중' };
      case 'data_uploaded':
        return { icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100', text: '데이터 업로드됨' };
      case 'draft':
        return { icon: FileText, color: 'text-gray-500', bg: 'bg-gray-100', text: '초안' };
      default:
        return { icon: FileText, color: 'text-gray-600', bg: 'bg-gray-100', text: '시작 전' };
    }
  };

  const statusInfo = getStatusInfo(assignment.status || 'in-progress');
  const StatusIcon = statusInfo.icon;

  return (
    <Card className={`hover:shadow-md transition-shadow ${isSample ? 'opacity-60' : ''}`}>
      <CardHeader>
        <CardTitle className="text-lg">
          {assignment.title}{isSample ? ' (샘플)' : ''}
        </CardTitle>
        <CardDescription>
          {assignment.description || `${assignment.grade} ${assignment.class} • ${assignment.students}명`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-4 h-4 ${statusInfo.color}`} />
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.bg} ${statusInfo.color}`}>
              {statusInfo.text}
            </span>
            {assignment.status === 'in-progress' && assignment.currentStep && (
              <span className="text-xs text-gray-500">- {assignment.currentStep}</span>
            )}
          </div>
          {!isSample && onDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if(confirm('정말로 이 과제를 삭제하시겠습니까?')) {
                  onDelete(assignment.id);
                }
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="space-y-2">
          <Button
            className="w-full"
            variant={assignment.status === 'completed' ? 'default' : 'outline'}
            onClick={() => onContinue(assignment.id)}
            disabled={(!isSample && assignment.status !== 'completed' && assignment.status !== 'in-progress') || (isSample && assignment.id !== '3')}
          >
            <Play className="w-4 h-4 mr-2" />
            {assignment.status === 'completed' ? '결과 보기' : '과제 계속하기'}{isSample ? ' (샘플)' : ''}
          </Button>

          {!isSample && assignment.status === 'draft' && onUpdate && (
            <Button
              className="w-full"
              variant="default"
              onClick={() => onUpdate(assignment.id)}
            >
              과제 수정하기
            </Button>
          )}


        </div>
      </CardContent>
    </Card>
  );
};

export default AssignmentCard;
