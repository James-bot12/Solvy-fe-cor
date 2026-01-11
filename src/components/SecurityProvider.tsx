import React, { createContext, useContext, ReactNode } from 'react';
import { sanitizeTextInput, validateEmail, validateStringLength } from '@/utils/inputValidation';

interface SecurityContextType {
  sanitizeInput: (input: string) => string;
  validateEmail: (email: string) => boolean;
  validateLength: (str: string, maxLength: number) => boolean;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (context === undefined) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};

export const SecurityProvider = ({ children }: { children: ReactNode }) => {
  const value: SecurityContextType = {
    sanitizeInput: sanitizeTextInput,
    validateEmail,
    validateLength: validateStringLength,
  };

  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
};