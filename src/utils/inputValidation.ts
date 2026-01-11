// Input validation and sanitization utilities

export const validateFileUpload = (file: File): { isValid: boolean; error?: string } => {
  // File size validation (50MB max)
  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
  if (file.size > MAX_FILE_SIZE) {
    return { isValid: false, error: '파일 크기는 50MB를 초과할 수 없습니다.' };
  }

  // File type validation - check both extension and MIME type
  const allowedExtensions = ['.xlsx', '.xls', '.csv', '.txt', '.pdf', '.docx', '.doc', '.pptx', '.ppt'];
  const allowedMimeTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
    'text/csv', // .csv
    'text/plain', // .txt
    'application/pdf', // .pdf
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/msword', // .doc
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'application/vnd.ms-powerpoint' // .ppt
  ];

  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!allowedExtensions.includes(fileExtension)) {
    return { isValid: false, error: '지원되지 않는 파일 형식입니다. Excel, CSV, TXT, PDF, Word, PowerPoint 파일만 허용됩니다.' };
  }

  if (!allowedMimeTypes.includes(file.type)) {
    return { isValid: false, error: '파일의 MIME 타입이 유효하지 않습니다.' };
  }

  // Filename validation
  if (file.name.length > 255) {
    return { isValid: false, error: '파일명이 너무 깁니다. (최대 255자)' };
  }

  // Check for potentially dangerous filenames
  const dangerousPatterns = [
    /\.\./,  // Directory traversal
    /[<>:"|?*]/,  // Windows reserved characters
    /^\./,  // Hidden files
    /\.(exe|bat|cmd|scr|vbs|js|jar)$/i  // Executable files
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(file.name)) {
      return { isValid: false, error: '파일명에 허용되지 않는 문자가 포함되어 있습니다.' };
    }
  }

  return { isValid: true };
};

export const sanitizeTextInput = (input: string): string => {
  if (!input) return '';
  
  // Remove potential XSS vectors
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/<[^>]*>/g, '') // Remove all HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: URLs
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim();
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateStringLength = (str: string, maxLength: number): boolean => {
  return str.length <= maxLength;
};

export const validateNumericInput = (value: string): { isValid: boolean; number?: number } => {
  const num = parseFloat(value);
  if (isNaN(num)) {
    return { isValid: false };
  }
  return { isValid: true, number: num };
};

export const sanitizeOCRText = (text: string): string => {
  if (!text) return '';
  
  // Clean up common OCR artifacts
  let cleaned = text
    // Remove excessive whitespace
    .replace(/\s+/g, ' ')
    // Remove control characters except newlines and tabs
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F-\x9F]/g, '')
    // Remove potential injection patterns
    .replace(/[<>'"]/g, '')
    // Normalize line breaks
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  // Limit length to prevent memory issues
  if (cleaned.length > 100000) { // 100KB limit
    cleaned = cleaned.substring(0, 100000);
  }

  return cleaned;
};

export const validateCSVStructure = (data: string[][]): { isValid: boolean; error?: string } => {
  if (!data || data.length === 0) {
    return { isValid: false, error: 'CSV 파일이 비어있습니다.' };
  }

  // Check if we have at least a header row and one data row
  if (data.length < 2) {
    return { isValid: false, error: 'CSV 파일에 최소 2개의 행(헤더 + 데이터)이 필요합니다.' };
  }

  // Check if all rows have the same number of columns
  const expectedColumns = data[0].length;
  for (let i = 1; i < data.length; i++) {
    if (data[i].length !== expectedColumns) {
      return { isValid: false, error: `행 ${i + 1}의 열 수가 일치하지 않습니다.` };
    }
  }

  // Validate reasonable limits
  if (expectedColumns > 100) {
    return { isValid: false, error: '열의 수가 너무 많습니다. (최대 100개)' };
  }

  if (data.length > 10000) {
    return { isValid: false, error: '행의 수가 너무 많습니다. (최대 10,000개)' };
  }

  return { isValid: true };
};

export const rateLimitChecker = (() => {
  const requests = new Map<string, number[]>();
  
  return (key: string, maxRequests: number = 10, timeWindow: number = 60000): boolean => {
    const now = Date.now();
    const userRequests = requests.get(key) || [];
    
    // Remove old requests outside the time window
    const validRequests = userRequests.filter(time => now - time < timeWindow);
    
    if (validRequests.length >= maxRequests) {
      return false; // Rate limit exceeded
    }
    
    // Add current request
    validRequests.push(now);
    requests.set(key, validRequests);
    
    return true; // Request allowed
  };
})();