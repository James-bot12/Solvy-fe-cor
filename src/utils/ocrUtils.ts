
import { createWorker } from 'tesseract.js';
import { sanitizeOCRText } from './inputValidation';

export const extractTextFromImage = async (imageFile: File): Promise<string> => {
  const worker = await createWorker('kor+eng');
  
  try {
    const { data: { text } } = await worker.recognize(imageFile);
    // Sanitize OCR output to prevent potential security issues
    return sanitizeOCRText(text);
  } catch (error) {
    console.error('OCR 처리 중 오류:', error);
    throw new Error('텍스트 추출에 실패했습니다.');
  } finally {
    await worker.terminate();
  }
};

export const processStudentAnswers = (rawText: string): { studentId: string; answer: string }[] => {
  // Sanitize input first
  const sanitizedText = sanitizeOCRText(rawText);
  const lines = sanitizedText.split('\n').filter(line => line.trim());
  const answers: { studentId: string; answer: string }[] = [];
  
  // Limit number of processed lines to prevent excessive processing
  const maxLines = Math.min(lines.length, 1000);
  
  for (let index = 0; index < maxLines; index++) {
    const line = lines[index];
    if (line.trim()) {
      answers.push({
        studentId: `학생${String(index + 1).padStart(3, '0')}`,
        answer: line.trim()
      });
    }
  }
  
  return answers;
};
