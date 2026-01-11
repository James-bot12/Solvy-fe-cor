
import React from 'react';
import { FileText } from 'lucide-react';

interface FileAnalysisInfoProps {
  questionCount: number;
  studentCount: number;
}

const FileAnalysisInfo = ({ questionCount, studentCount }: FileAnalysisInfoProps) => {
  return (
    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-5 h-5 text-green-600" />
        <h3 className="font-medium text-green-900">파일 분석 완료</h3>
      </div>
      <p className="text-green-800">
        총 <strong>{questionCount}개 문항</strong>이 인식되었습니다. 
        (학생 수: <strong>{studentCount}명</strong>)
      </p>
    </div>
  );
};

export default FileAnalysisInfo;
