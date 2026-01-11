
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

interface CreateAssignmentCardProps {
  onClick: () => void;
}

const CreateAssignmentCard = ({ onClick }: CreateAssignmentCardProps) => {
  return (
    <Card 
      className="border-2 border-dashed border-gray-300 hover:border-blue-400 cursor-pointer transition-colors"
      onClick={onClick}
    >
      <CardContent className="flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
          <Plus className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">새 과제 생성</h3>
          <p className="text-sm text-gray-500 mt-1">클릭하여 새 과제를 생성하세요</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CreateAssignmentCard;
