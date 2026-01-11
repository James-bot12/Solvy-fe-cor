
import * as XLSX from 'xlsx';

// User defined interfaces
interface GradingRule {
  rule_type: string;
  logic_operator: string;
  keywords: string[];
}

interface QuestionData {
  question_text: string;
  correct_answer: string;
  keywords: string[];
  logic_rules: GradingRule[];
}

interface StudentAnswerItem {
  question_index: number; // 0-based index matching questions array
  answer_text: string;
}

interface StudentData {
  student_name: string;
  answers: StudentAnswerItem[];
}

export interface ParsedData {
  questions: QuestionData[];
  student_answers: StudentData[];
}

export const parseExcelData = (file: File | string): Promise<ParsedData> => {
  return new Promise((resolve, reject) => {
    try {
      if (typeof file === 'string') {
        const parsed = parseCsvString(file);
        resolve(parsed);
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Get raw data
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
              header: 1,
              defval: '' 
            }) as string[][];
            
            const parsed = parseExcelArray(jsonData);
            console.log('Parsed data:', parsed);
            
            resolve(parsed);
          } catch (error) {
            console.error('Excel parsing error:', error);
            reject(new Error('Excel 파일 파싱 중 오류가 발생했습니다.'));
          }
        };
        reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
        reader.readAsArrayBuffer(file);
      }
    } catch (error) {
      console.error('File parsing error:', error);
      reject(new Error('파일 처리 중 오류가 발생했습니다.'));
    }
  });
};

const parseCsvString = (csvContent: string): ParsedData => {
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  if (lines.length < 2) {
    throw new Error('파일에 충분한 데이터가 없습니다.');
  }

  // Row 0: Header (Name/ID, Q1, Q2...)
  const headerRow = lines[0].split(',');
  
  // Extract questions from Column B onwards (Index 1+)
  const questions: QuestionData[] = [];
  for (let i = 1; i < headerRow.length; i++) {
    const qText = headerRow[i]?.trim();
    if (qText) {
      questions.push({
        question_text: qText,
        correct_answer: "", 
        keywords: [],
        logic_rules: []
      });
    }
  }

  const students: StudentData[] = [];

  // Parse rows (Students)
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',');
    const studentName = row[0]?.trim();
    
    if (!studentName) continue;
    
    const answers: StudentAnswerItem[] = [];
    
    // Map answers to questions
    // Column B (index 1) corresponds to Question 0
    for (let j = 0; j < questions.length; j++) {
      const answerText = row[j + 1]?.trim() || '';
      answers.push({
        question_index: j,
        answer_text: answerText
      });
    }

    students.push({
      student_name: studentName,
      answers: answers
    });
  }
  
  return { questions, student_answers: students };
};

const parseExcelArray = (data: string[][]): ParsedData => {
  if (data.length < 2) {
    throw new Error('파일에 충분한 데이터가 없습니다.');
  }

  // Row 0: Header (Name/ID, Q1, Q2...)
  const headerRow = data[0];
  
  // Extract questions from Column B onwards (Index 1+)
  const questions: QuestionData[] = [];
  for (let i = 1; i < headerRow.length; i++) {
    const qText = headerRow[i]?.toString().trim();
    if (qText && qText !== 'undefined') {
      questions.push({
        question_text: qText,
        correct_answer: "",
        keywords: [],
        logic_rules: []
      });
    }
  }

  const students: StudentData[] = [];

  // Parse rows (Students)
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const studentName = row[0]?.toString().trim();
    
    if (!studentName) continue;
    
    const answers: StudentAnswerItem[] = [];
    
    // Map answers to questions
    // Column B (index 1) corresponds to Question 0
    for (let j = 0; j < questions.length; j++) {
      const answerText = row[j + 1]?.toString().trim() || '';
      answers.push({
        question_index: j,
        answer_text: answerText
      });
    }
    
    students.push({
      student_name: studentName,
      answers: answers
    });
  }
  
  return { questions, student_answers: students };
};
