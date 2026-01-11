
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Edit, Save, X } from 'lucide-react';

interface StudentAnswer {
  id: string;
  name: string;
  questions: { [key: string]: string };
}

interface StudentAnswerCardProps {
  student: StudentAnswer;
  selectedQuestion: string;
  maskingEnabled: boolean;
  onAnswerUpdate: (studentId: string, questionId: string, newAnswer: string) => void;
}

const StudentAnswerCard = ({ 
  student, 
  selectedQuestion, 
  maskingEnabled, 
  onAnswerUpdate 
}: StudentAnswerCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');

  const answer = student.questions[selectedQuestion] || 'No answer';

  const maskStudentName = (name: string) => {
    if (!maskingEnabled) return name;
    return name.charAt(0) + '*'.repeat(name.length - 1);
  };

  const maskAnswer = (answer: string) => {
    if (!maskingEnabled) return answer;
    return answer.replace(/[가-힣]{2,}/g, (match) => 
      match.charAt(0) + '*'.repeat(match.length - 1)
    );
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditText(answer);
  };

  const handleSave = () => {
    onAnswerUpdate(student.id, selectedQuestion, editText);
    setIsEditing(false);
    setEditText('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText('');
  };

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {student.id}
            </Badge>
            {maskStudentName(student.name)}
          </CardTitle>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button onClick={handleSave} size="sm" className="bg-green-600 hover:bg-green-700">
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </Button>
                <Button onClick={handleCancelEdit} variant="outline" size="sm">
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={handleEdit} variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">Edit Answer</Label>
            <Textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="min-h-32"
              placeholder="Edit here if there are OCR errors..."
            />
          </div>
        ) : (
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">Student Response</Label>
            <div className="p-4 bg-gray-50 rounded border min-h-32">
              <p className="whitespace-pre-wrap leading-relaxed">
                {maskAnswer(answer)}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StudentAnswerCard;
