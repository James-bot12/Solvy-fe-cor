
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database } from 'lucide-react';

interface DataBankProps {
  showDialog: boolean;
  onDialogChange: (open: boolean) => void;
}

const DataBank = ({ onDialogChange }: DataBankProps) => {
  const handleNavigateToDataBank = () => {
    window.location.href = '/data-bank';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Data Bank
        </CardTitle>
        <CardDescription>Check grade-level and subject-specific assessment data</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="p-3 border rounded-lg">
            <h4 className="font-medium">Assessment Data</h4>
            <p className="text-sm text-gray-500">Subject-specific grading criteria and keyword data</p>
          </div>
          <div className="p-3 border rounded-lg">
            <h4 className="font-medium">Assignment References</h4>
            <p className="text-sm text-gray-500">Assignments and assessment examples from other teachers</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full mt-4"
          onClick={handleNavigateToDataBank}
        >
          Go to Data Bank
        </Button>
      </CardContent>
    </Card>
  );
};

export default DataBank;
