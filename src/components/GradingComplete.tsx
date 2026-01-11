
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, BarChart3, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GradingCompleteProps {
  onViewResults: () => void;
  onGoHome: () => void;
}

const GradingComplete = ({ onViewResults, onGoHome }: GradingCompleteProps) => {
  const navigate = useNavigate();

  const handleViewResults = () => {
    navigate('/grading-results');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">채점 완료!</h2>
          <p className="text-gray-600 mb-8">
            모든 학생 답안이 성공적으로 채점되었습니다. 
            <br />
            결과를 확인하거나 메인 페이지로 돌아가세요.
          </p>
          
          <div className="space-y-4">
            <Button 
              onClick={handleViewResults}
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              채점 결과 보기
            </Button>
            
            <Button 
              onClick={onGoHome}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Home className="w-5 h-5 mr-2" />
              홈으로 돌아가기
            </Button>
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>팁:</strong> '채점 결과' 메뉴에서 언제든지 채점 결과를 확인할 수 있습니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GradingComplete;
