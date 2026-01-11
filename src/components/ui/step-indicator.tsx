import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
}

export const StepIndicator = ({ currentStep, totalSteps, stepLabels }: StepIndicatorProps) => {
  return (
    <div className="w-full mb-8">
      <div className="flex justify-between items-center mb-4">
        {stepLabels.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          
          return (
            <div key={stepNumber} className="flex-1">
              <div className={cn(
                "text-center transition-all duration-300",
                isActive ? "text-emailver-primary font-bold" : isCompleted ? "text-emailver-primary" : "text-muted-foreground"
              )}>
                <div className="text-sm font-medium">{`${stepNumber}단계`}</div>
                <div className="text-xs mt-1">{label}</div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="w-full bg-border h-1 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-emailver-primary to-primary-glow transition-all duration-500 ease-out"
          style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
        />
      </div>
    </div>
  );
};