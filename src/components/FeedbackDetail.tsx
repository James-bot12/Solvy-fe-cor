
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Printer } from 'lucide-react';

interface FeedbackDetailProps {
  selectedStudent: string;
  feedback: string;
  onEditFeedback: () => void;
}

const FeedbackDetail = ({ selectedStudent, feedback, onEditFeedback }: FeedbackDetailProps) => {
  if (!selectedStudent) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>AI 생성 피드백</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEditFeedback}>
              <Edit className="w-4 h-4 mr-2" />
              수정
            </Button>
            <Button variant="outline">
              <Printer className="w-4 h-4 mr-2" />
              인쇄
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose max-w-none">
          <div className="bg-gray-50 p-4 rounded-lg border">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
              {feedback}
            </pre>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>팁:</strong> 피드백을 클릭하여 직접 수정할 수 있습니다. 
              수정된 내용은 PDF 보고서에 반영됩니다.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FeedbackDetail;
