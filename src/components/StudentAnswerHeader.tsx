
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';

interface StudentAnswerHeaderProps {
  maskingEnabled: boolean;
  onMaskingToggle: (enabled: boolean) => void;
}

const StudentAnswerHeader = ({ maskingEnabled, onMaskingToggle }: StudentAnswerHeaderProps) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold">학생 답안 검토</h2>
        <p className="text-gray-600 mt-1">문항별로 학생 답안을 검토하고 수정하세요</p>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="masking"
          checked={maskingEnabled}
          onCheckedChange={onMaskingToggle}
        />
        <Label htmlFor="masking" className="flex items-center gap-2">
          {maskingEnabled ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          개인정보 마스킹
        </Label>
      </div>
    </div>
  );
};

export default StudentAnswerHeader;
