
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { FileText } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

const EmptyState = ({ title, description, icon }: EmptyStateProps) => {
  return (
    <Card>
      <CardContent className="flex items-center justify-center h-96">
        <div className="text-center text-gray-500">
          {icon || <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />}
          <h3 className="text-lg font-medium mb-2">{title}</h3>
          <p>{description}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmptyState;
