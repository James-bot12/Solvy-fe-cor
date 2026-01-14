import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Upload, X, Plus, Download, FileText, FileSpreadsheet, Scan, ArrowLeft, ArrowRight, Save, Trash2, Info, CheckCircle, Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { parseExcelData, ParsedData } from '@/utils/excelParser';
import { generateUniqueFileName } from '@/utils/fileUtils';
import { supabase } from '@/integrations/supabase/client';
import { saveJSON } from '@/utils/localStorageManager';
import { referenceService, CriteriaOption } from '@/services/referenceService';
import { profileService, ProfileData } from '@/services/profileService';
import { gradingService, CreateSessionPayload, LogicSuggestion } from '@/services/gradingService';

interface AssignmentCreateFormProps {
  assignmentId?: string;
  onStudentAnswersUpdate: (answers: any[], questions: string[]) => void;
  onProceed: () => void;
  onCancel: () => void;
}

// ParsedData is imported, but we might need to map it or use it.

type RuleType = 'keyword_check' | 'increase_decrease' | 'condition' | 'cause_effect' | 'direct_proportion' | 'inverse_proportion' | 'sequence' | 'premise_result';

interface GradingRule {
  rule_type: RuleType;
  logic_operator: 'AND' | 'OR';
  keywords: string[];
}

const RULE_METADATA: Record<RuleType, { label: string; description: string; example: string }> = {
  keyword_check: { label: '키워드 체크', description: '특정 키워드의 유무를 확인합니다', example: '예시: "광합성" 단어 포함 여부' },
  increase_decrease: { label: '증감 (Increase/Decrease)', description: 'A가 증감함에 따라 B가 변화한다', example: '예시: 온도가 오르면 부피가 증가한다' },
  condition: { label: '조건 (Condition)', description: 'A 조건이 만족되면 B가 성립한다', example: '예시: 80점 이상이면 합격이다' },
  cause_effect: { label: '원인-결과 (Cause-Effect)', description: 'A 때문에 B가 발생한다', example: '예시: 지구 온난화 → 해수면 상승' },
  direct_proportion: { label: '정비례 (Direct Proportion)', description: 'A가 증가/감소하면 B도 증가/감소한다', example: '예시: 속력 ↑ → 이동 거리 ↑, 속력 ↓ → 이동 거리 ↓' },
  inverse_proportion: { label: '반비례 (Inverse Proportion)', description: 'A가 증가/감소하면 B는 감소/증가한다', example: '예시: 압력 ↑ → 부피 ↓, 압력 ↓ → 부피 ↑' },
  sequence: { label: '순서 (Sequence)', description: 'A → B → C 순서로 진행된다', example: '예시: 발아 → 성장 → 개화' },
  premise_result: { label: '전제-결과 (Premise-Result)', description: 'A가 성립해야 B가 가능하다', example: '예시: 투표권이 있어야 투표가 가능하다' },
};

interface QuestionConfig {
  [key: string]: {
    keywords: string[];
    rules: GradingRule[];
  }
}

const AssignmentCreateForm = ({ assignmentId, onStudentAnswersUpdate, onProceed, onCancel }: AssignmentCreateFormProps) => {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Wizard State
  const [currentStep, setCurrentStep] = useState(1);

  // Global State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userCredit, setUserCredit] = useState<number>(0);

  // Step 1: Basic Info
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    grade: '',
    class: '',
    semester: '',
    subject: '',
    customSubject: '',
    criteria: '',
    teacherId: 0,
  });
  const [showCustomSubject, setShowCustomSubject] = useState(false);

  // Step 2: Files & Score Config
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isParsing, setIsParsing] = useState(false);

  const [scoreConfig, setScoreConfig] = useState({
    minScore: 0,
    maxScore: 5,
    intervals: 1
  });
  const [showExcelExample, setShowExcelExample] = useState(false);
  const [showScanExample, setShowScanExample] = useState(false);

  // Dynamic Reference Data State
  const [subjectOptions, setSubjectOptions] = useState<{ key: string; value: string }[]>([]);
  const [criteriaOptions, setCriteriaOptions] = useState<CriteriaOption[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingCriteria, setLoadingCriteria] = useState(false);

  const [questionConfigs, setQuestionConfigs] = useState<QuestionConfig>({});
  
  // Track expanded state for questions
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});

  // AI Generation State
  const [questionStatus, setQuestionStatus] = useState<Record<string, 'idle' | 'loading' | 'found' | 'not_found' | 'generating' | 'failed'>>({});
  const [manualCorrectAnswers, setManualCorrectAnswers] = useState<Record<string, string>>({});
  const [pollingIntervals, setPollingIntervals] = useState<Record<string, NodeJS.Timeout>>({});
  const [logicSuggestions, setLogicSuggestions] = useState<Record<string, LogicSuggestion[]>>({});
  const [logicSuggestLoading, setLogicSuggestLoading] = useState<Record<string, boolean>>({});

  // Step 4: Student Review
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [editedStudentAnswers, setEditedStudentAnswers] = useState<any[]>([]);

  const [showConfirmation, setShowConfirmation] = useState(false);

  // ... (Keep existing rule helpers) ...
  const addGradingRule = (qNum: string) => {
    const newRule: GradingRule = {
      rule_type: 'keyword_check',
      logic_operator: 'AND',
      keywords: [],
    };
    setQuestionConfigs(prev => ({
      ...prev,
      [qNum]: {
        ...prev[qNum],
        rules: [...(prev[qNum]?.rules || []), newRule]
      }
    }));
  };

  // Cleanup effect for polling
  React.useEffect(() => {
    return () => {
      Object.values(pollingIntervals).forEach(clearInterval);
    };
  }, [pollingIntervals]);

  const removeGradingRule = (qNum: string, ruleIndex: number) => {
    setQuestionConfigs(prev => ({
      ...prev,
      [qNum]: {
        ...prev[qNum],
        rules: prev[qNum].rules.filter((_, i) => i !== ruleIndex)
      }
    }));
  };

  const updateGradingRule = (qNum: string, ruleIndex: number, field: keyof GradingRule, value: any) => {
    setQuestionConfigs(prev => ({
      ...prev,
      [qNum]: {
        ...prev[qNum],
        rules: prev[qNum].rules.map((rule, i) =>
          i === ruleIndex ? { ...rule, [field]: value } : rule
        )
      }
    }));
  };

  // Constants
  const grades = [
    '초등학교 1학년', '초등학교 2학년', '초등학교 3학년', '초등학교 4학년', '초등학교 5학년', '초등학교 6학년',
    '중학교 1학년', '중학교 2학년', '중학교 3학년',
    '고등학교 1학년', '고등학교 2학년', '고등학교 3학년'
  ];

  // EFFECTS
  // Fetch Subjects when Grade changes
  React.useEffect(() => {
    const fetchSubjects = async () => {
      if (!formData.grade) return;

      setLoadingSubjects(true);
      try {
        const subjects = await referenceService.getSubjects(formData.grade);
        setSubjectOptions(subjects);
        // Reset subject if current selection is not in new list
        if (!subjects.find(s => s.key === formData.subject)) {
          setFormData(prev => ({ ...prev, subject: '', criteria: '' }));
          setCriteriaOptions([]);
        }
      } catch (error) {
        console.error("Failed to fetch subjects:", error);
        toast({ title: "오류", description: "과목 목록을 불러오지 못했습니다.", variant: "destructive" });
        setSubjectOptions([]);
      } finally {
        setLoadingSubjects(false);
      }
    };

    fetchSubjects();
  }, [formData.grade]);

  // Fetch Criteria when Subject changes
  React.useEffect(() => {
    const fetchCriteria = async () => {
      if (!formData.subject) {
        setCriteriaOptions([]);
        return;
      }

      setLoadingCriteria(true);
      try {
        const criteria = await referenceService.getCriteria(formData.subject);
        setCriteriaOptions(criteria);
      } catch (error) {
        console.error("Failed to fetch criteria:", error);
        setCriteriaOptions([]);
      } finally {
        setLoadingCriteria(false);
      }
    };

    fetchCriteria();
  }, [formData.subject]);

  // Updated useEffect for parsedData
  React.useEffect(() => {
    if (parsedData) {
      // Initialize question configs when parsed data is available
      const configs: QuestionConfig = {};
      parsedData.questions.forEach((q, idx) => {
        const qNum = (idx + 1).toString();
        // Use parsed keywords/rules if available, otherwise default
        if (!configs[qNum]) {
          configs[qNum] = {
            keywords: q.keywords || [],
            rules: (q.logic_rules || []).map((r: any) => {
              const validRuleType = Object.keys(RULE_METADATA).includes(r.rule_type) ? r.rule_type : 'keyword_check';
              return {
                rule_type: validRuleType as RuleType,
                logic_operator: (r.logic_operator as 'AND' | 'OR') || 'AND',
                keywords: Array.isArray(r.keywords) ? r.keywords : [],
              };
            })
          };
        }
      });
      setQuestionConfigs(prev => ({ ...configs, ...prev }));

      // Initialize edited answers (transforming from new structure if needed by existing UI)
      // The Step 4 UI uses editedStudentAnswers.
      // We need to ensure editedStudentAnswers has 'id', 'name', 'questions' map.
      // New structure: student_name, answers: [{question_index, answer_text}]
      const transformedStudents = parsedData.student_answers.map((s, idx) => {
        const qMap: { [key: string]: string } = {};
        s.answers.forEach(a => {
          qMap[(a.question_index + 1).toString()] = a.answer_text;
        });
        return {
          id: (idx + 1).toString(), // Generate ID since it might not be in file
          name: s.student_name,
          questions: qMap
        };
      });
      setEditedStudentAnswers(transformedStudents);
    }
  }, [parsedData]);

  // Load existing assignment data if assignmentId is provided
  React.useEffect(() => {
    const loadExistingAssignment = async () => {
      if (!assignmentId) return;

      const mapGradeFromApi = (level: string) => {
        const num = parseInt(level);
        if (isNaN(num)) return level;
        if (num >= 1 && num <= 6) return `초등학교 ${num}학년`;
        if (num >= 7 && num <= 9) return `중학교 ${num - 6}학년`;
        if (num >= 10 && num <= 12) return `고등학교 ${num - 9}학년`;
        return level;
      };

      try {
        setIsParsing(true);
        const session = await gradingService.getGradingSession(assignmentId);





        if (session.questions && session.student_answers) {
           const constructedParsedData: ParsedData = {
             questions: session.questions.map(q => ({
               question_text: q.question_text,
               correct_answer: q.correct_answer,
               keywords: q.keywords,
               logic_rules: (q.logic_rules || []).map(r => ({
                   rule_type: r.type,
                   logic_operator: r.logic,
                   keywords: r.keywords,
               })),
             })),
             student_answers: session.student_answers.map(s => ({
               student_name: s.student_name,
               answers: s.answers.map(a => ({
                 question_index: a.question_index,
                 answer_text: a.answer_text
               }))
             }))
           };

           // Set manual correct answers
           const correctAnswersMap: Record<string, string> = {};
           session.questions.forEach((q, idx) => {
             correctAnswersMap[(idx + 1).toString()] = q.correct_answer;
           });
           setManualCorrectAnswers(correctAnswersMap);

           setParsedData(constructedParsedData);
           setUploadedFiles([new File([""], "existing_data.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })]);
        }

        setFormData(prev => ({
          ...prev,
          title: session.title,
          description: session.description,
          grade: mapGradeFromApi(session.grade_level || ''),
          class: session.class_name || '',
          semester: session.semester === '1학기' ? '1' : '2',
          subject: session.subject_id?.toString() || '',
          criteria: session.performance_criteria_id?.toString() || '',
          teacherId: session.teacher_id
        }));

        setScoreConfig({
          minScore: parseFloat(session.min_score),
          maxScore: parseFloat(session.max_score),
          intervals: parseFloat(session.interval_score)
        });

        toast({ title: "과제 데이터 로드됨", description: "기존 과제 데이터를 불러왔습니다." });
      } catch (error) {
        console.error("Failed to load assignment:", error);
        toast({ title: "로드 실패", description: "과제 데이터를 불러오지 못했습니다.", variant: "destructive" });
      } finally {
        setIsParsing(false);
      }
    };

    loadExistingAssignment();
  }, [assignmentId]);


  // Handler updates

  // HANDLERS
  const handleGradeChange = (grade: string) => {
    setFormData(prev => ({ ...prev, grade, subject: '', customSubject: '', criteria: '' }));
    setShowCustomSubject(false);
  };

  const handleSubjectChange = (subject: string) => {
    setFormData(prev => ({ ...prev, subject, customSubject: '', criteria: '' }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploadedFiles(prev => [...prev, ...files]);
    const excelFile = files.find(file => file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'));

    if (excelFile) {
      setIsParsing(true);
      setUploadProgress(0);

      // Simulate progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          const next = prev + 10;
          return next > 90 ? 90 : next;
        });
      }, 100);

      try {
        let parsed;
        if (excelFile.name.endsWith('.csv')) {
          const text = await excelFile.text();
          parsed = await parseExcelData(text);
        } else {
          parsed = await parseExcelData(excelFile);
        }

        clearInterval(interval);
        setUploadProgress(100);

        setTimeout(() => {
          setParsedData(parsed);
          setIsParsing(false);
          toast({ title: "분석 완료", description: `총 ${parsed.questions.length}개의 문항, ${parsed.student_answers.length}명의 학생을 찾았습니다.` });
        }, 500);

      } catch (error) {
        clearInterval(interval);
        setIsParsing(false);
        setUploadProgress(0);
        toast({ title: "오류", description: "파일 분석에 실패했습니다.", variant: "destructive" });
      }
    }
  };

  // AI Generation Handlers
  const fetchReferenceQuestion = async (qNum: string, questionText: string) => {
    setQuestionStatus(prev => ({ ...prev, [qNum]: 'loading' }));
    try {
      const result = await referenceService.searchReferenceQuestions({ question_text: questionText, limit: 1 });
      if (result.total_found > 0 && result.similar_questions.length > 0) {
        const similar = result.similar_questions[0];
        setQuestionConfigs(prev => ({
          ...prev,
          [qNum]: {
            keywords: similar.keywords || [],
            rules: (similar.logic_rules || []).map((r: any) => {
              const validRuleType = Object.keys(RULE_METADATA).includes(r.rule_type) ? r.rule_type : 'keyword_check';
              return {
                rule_type: validRuleType as RuleType,
                logic_operator: (r.logic_operator as 'AND' | 'OR') || 'AND',
                description: r.description || '',
                keywords: Array.isArray(r.keywords) ? r.keywords : [],
                optional: Array.isArray(r.optional) ? r.optional.length > 0 : (!!r.optional)
              };
            })
          }
        }));
        setQuestionStatus(prev => ({ ...prev, [qNum]: 'found' }));
      } else {
        setQuestionStatus(prev => ({ ...prev, [qNum]: 'not_found' }));
      }
    } catch (error) {
      console.error("Error searching reference question:", error);
      setQuestionStatus(prev => ({ ...prev, [qNum]: 'not_found' }));
    }
  };

  const handleGenerateAI = async (qNum: string, questionText: string) => {
    const correctAnswer = manualCorrectAnswers[qNum];
    if (!correctAnswer) {
      toast({ title: "정보 부족", description: "모범 답안을 입력해주세요.", variant: "destructive" });
      return;
    }

    setQuestionStatus(prev => ({ ...prev, [qNum]: 'generating' }));

    try {
      const criteriaId = parseInt(formData.criteria);
      await referenceService.generateReferenceQuestions({
        question_text: questionText,
        correct_answer: correctAnswer,
        criteria_id: isNaN(criteriaId) ? 0 : criteriaId // Fallback if no criteria selected, though unlikely in flow
      });

      // Start polling
      const intervalId = setInterval(async () => {
        const result = await referenceService.searchReferenceQuestions({ question_text: questionText, limit: 1 });
        if (result.total_found > 0 && result.similar_questions.length > 0) {
          const similar = result.similar_questions[0];
          // Check if rules/keywords are populated
          if ((similar.keywords && similar.keywords.length > 0) || (similar.logic_rules && similar.logic_rules.length > 0)) {
            // Success!
            setQuestionConfigs(prev => ({
              ...prev,
              [qNum]: {
                keywords: similar.keywords || [],
                rules: (similar.logic_rules || []).map((r: any) => {
                  const validRuleType = Object.keys(RULE_METADATA).includes(r.rule_type) ? r.rule_type : 'keyword_check';
                  return {
                    rule_type: validRuleType as RuleType,
                    logic_operator: (r.logic_operator as 'AND' | 'OR') || 'AND',
                    description: r.description || '',
                    keywords: Array.isArray(r.keywords) ? r.keywords : [],
                    optional: Array.isArray(r.optional) ? r.optional.length > 0 : (!!r.optional)
                  };
                })
              }
            }));
            setQuestionStatus(prev => ({ ...prev, [qNum]: 'found' }));
            clearInterval(intervalId);
            setPollingIntervals(prev => {
              const newIntervals = { ...prev };
              delete newIntervals[qNum];
              return newIntervals;
            });
          }
        }
      }, 30000); // Poll every 30s

      // Set timeout to fail after 3 mins
      setTimeout(() => {
        clearInterval(intervalId);
        setPollingIntervals(prev => {
          const newIntervals = { ...prev };
          if (newIntervals[qNum]) { // Only if still polling
            setQuestionStatus(status => ({ ...status, [qNum]: 'failed' }));
            delete newIntervals[qNum];
            toast({ title: "AI 생성 실패", description: "AI가 응답하지 않습니다. 수동으로 설정해주세요.", variant: "destructive" });
            return newIntervals;
          }
          return newIntervals;
        });
      }, 180000); // 3 mins

      setPollingIntervals(prev => ({ ...prev, [qNum]: intervalId }));

    } catch (error) {
      console.error("Error generating reference:", error);
      setQuestionStatus(prev => ({ ...prev, [qNum]: 'failed' }));
      toast({ title: "오류", description: "AI 생성 요청 중 오류가 발생했습니다.", variant: "destructive" });
    }
  };


  const generateScorePreview = () => {
    const { minScore, maxScore, intervals } = scoreConfig;
    if (intervals <= 0) return []; // Avoid infinite loop
    const scores = [];
    // Treat 'intervals' as step size
    for (let current = minScore; current <= maxScore; current += intervals) {
      scores.push(Number(current.toFixed(2)));
    }
    // Ensure maxScore is included if floating point math missed it slightly, 
    // but the loop condition <= usually handles it. 
    // However, if step doesn't divide evenly, user might expect it to stop or include max?
    // User example: 0, 100, 10 -> 0, 10... 100.
    return scores;
  };

  const constructPayload = (): CreateSessionPayload => {
    const subjectOption = subjectOptions.find(s => s.key === formData.subject);

    // Convert editedStudentAnswers to the payload format
    const studentAnswersPayload = editedStudentAnswers.map(student => ({
      student_name: student.name,
      answers: Object.entries(student.questions).map(([qIdx, ansText]) => ({
        question_index: parseInt(qIdx) - 1, // 0-indexed for API
        answer_text: ansText as string
      }))
    }));

    const questionsPayload = (parsedData?.questions || []).map((q, idx) => {
      const qNum = (idx + 1).toString();
      const config = questionConfigs[qNum] || { keywords: [], rules: [] };
      return {
        question_text: q.question_text,
        correct_answer: manualCorrectAnswers[qNum] || '', // Should ideally be populated
        keywords: config.keywords,
        logic_rules: config.rules.map(r => ({
          type: r.rule_type,
          logic: r.logic_operator,
          keywords: r.keywords
        }))
      };
    });

    return {
      teacher_id: formData.teacherId || 1,
      // The user curl example has teacher_id: 1. We might needed to fetch user ID.
      // For now, assuming token handles auth but payload needs an ID. 
      // Let's try to get ID from supabase if possible, or default to 1 as placeholder if backend ignores it for token user.
      title: formData.title,
      description: formData.description,
      subject_id: parseInt(formData.subject) || 0,
      performance_criteria_id: parseInt(formData.criteria) || 0,
      semester: formData.semester === '1' ? '1학기' : '2학기', // Adapt to what API expects. User example says "ganjil-2024". 
      // Let's strictly follow what user inputs or map.
      // Assuming simple string for now.
      min_score: scoreConfig.minScore,
      max_score: scoreConfig.maxScore,
      interval_score: scoreConfig.intervals,
      questions: questionsPayload,
      student_answers: studentAnswersPayload,
      class_name: formData.class,
      grade_level: formData.grade
    };
  };

  const handleDraftSave = async () => {
    try {
      setIsSubmitting(true);
      const payload = constructPayload();

      if (assignmentId) {
        await gradingService.updateGradingSession(assignmentId, payload);
        toast({ title: "수정 완료", description: "과제가 수정되어 임시 저장되었습니다." });
      } else {
        await gradingService.createGradingSession(payload);
        toast({ title: "임시 저장 완료", description: "과제가 임시 저장되었습니다." });
      }
      onProceed();
    } catch (error) {
      console.error("Draft save failed", error);
      toast({ title: "저장 실패", description: "저장 중 오류가 발생했습니다.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    setShowConfirmation(true);
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    setShowConfirmation(false);

    try {
      const payload = constructPayload();
      const requiredCredit = (parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0);

      let sessionId = assignmentId;

      if (userCredit < requiredCredit) {
        if (assignmentId) {
          await gradingService.updateGradingSession(assignmentId, payload);
        } else {
          await gradingService.createGradingSession(payload);
        }
        toast({ title: "임시 저장됨", description: "크레딧이 부족하여 임시 저장되었습니다." });
      } else {
        if (assignmentId) {
          await gradingService.updateGradingSession(assignmentId, payload);
        } else {
          const createRes = await gradingService.createGradingSession(payload);
          sessionId = createRes.data.id.toString();
        }

        if (sessionId) {
          await gradingService.startGrading(sessionId);
          toast({ title: "채점 시작", description: "과제 저장 및 채점이 시작되었습니다." });
        }
      }
      onProceed();

    } catch (e) {
      console.error(e);
      toast({ title: "오류", description: "요청 처리에 실패했습니다.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFetchLogicSuggestions = async (qNum: string, questionText: string, correctAnswer?: string, keywords: string[] = []) => {
    if (!correctAnswer || correctAnswer.trim().length < 3) {
      toast({ title: "정보 부족", description: "모범 답안을 먼저 입력해주세요.", variant: "destructive" });
      return;
    }
    setLogicSuggestLoading(prev => ({ ...prev, [qNum]: true }));
    try {
      const suggestions = await gradingService.previewLogicSuggestions({
        question_text: questionText,
        correct_answer: correctAnswer,
        keywords,
      });
      setLogicSuggestions(prev => ({ ...prev, [qNum]: suggestions }));
      toast({ title: "추천 완료", description: "논리 규칙 후보를 불러왔습니다." });
    } catch (error) {
      console.error("Logic suggestion error", error);
      toast({ title: "오류", description: "논리 추천을 불러오지 못했습니다.", variant: "destructive" });
    } finally {
      setLogicSuggestLoading(prev => ({ ...prev, [qNum]: false }));
    }
  };

  const applyLogicSuggestion = (qNum: string, suggestion: LogicSuggestion) => {
    setQuestionConfigs(prev => {
      const current = prev[qNum] || { keywords: [], rules: [] };
      const newRule: GradingRule = {
        rule_type: (Object.keys(RULE_METADATA).includes(suggestion.type) ? suggestion.type : 'keyword_check') as RuleType,
        logic_operator: suggestion.logic === 'AND' ? 'AND' : 'OR',
        keywords: suggestion.keywords || [],
      };

      const exists = current.rules.some(r =>
        r.rule_type === newRule.rule_type &&
        r.logic_operator === newRule.logic_operator &&
        JSON.stringify([...(r.keywords || [])].sort()) === JSON.stringify([...(newRule.keywords || [])].sort())
      );

      if (exists) return prev;

      return {
        ...prev,
        [qNum]: {
          ...current,
          rules: [...current.rules, newRule],
        }
      };
    });
  };


  // RENDER STEPS
  const renderStep1 = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>과제명 *</Label>
          <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="예: 1학기 중간고사" />
        </div>
        <div>
          <Label>과제 설명</Label>
          <Input value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="과제에 대한 간단한 설명" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>학년 *</Label>
          <Select onValueChange={handleGradeChange} value={formData.grade}>
            <SelectTrigger><SelectValue placeholder="학년 선택" /></SelectTrigger>
            <SelectContent>
              {grades.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>반</Label>
          <Input value={formData.class} onChange={e => setFormData({ ...formData, class: e.target.value })} placeholder="예: 1반" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>학기</Label>
          <Select value={formData.semester} onValueChange={v => setFormData({ ...formData, semester: v })}>
            <SelectTrigger><SelectValue placeholder="학기 선택" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1학기</SelectItem>
              <SelectItem value="2">2학기</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>과목 *</Label>
          <Select
            onValueChange={handleSubjectChange}
            value={formData.subject}
            disabled={!formData.grade || loadingSubjects}
          >
            <SelectTrigger>
              <SelectValue placeholder={loadingSubjects ? "로딩 중..." : "과목 선택"} />
            </SelectTrigger>
            <SelectContent>
              {subjectOptions.map(s => <SelectItem key={s.key} value={s.key}>{s.value}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label>수행 기준</Label>
        <Select
          value={formData.criteria}
          onValueChange={v => setFormData({ ...formData, criteria: v })}
          disabled={!formData.subject || loadingCriteria}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingCriteria ? "로딩 중..." : "수행 기준을 선택하세요"} />
          </SelectTrigger>
          <SelectContent>
            {criteriaOptions.map(c => (
              <SelectItem key={c.id} value={c.id.toString()}>[{c.code}] {c.value}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      {/* File Upload */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label>학생 답안 파일 (Excel/CSV) *</Label>
          <Button variant="outline" size="sm" onClick={() => setShowExcelExample(true)}><FileSpreadsheet className="w-4 h-4 mr-2" /> 작성 예시</Button>
        </div>

        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 transition-colors relative"
          onClick={() => fileInputRef.current?.click()}
        >
          <Input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileUpload}
            accept=".xlsx,.xls,.csv"
          />
          <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">클릭하거나 파일을 드래그하여 업로드하세요</p>
        </div>

        {/* Progress Bar */}
        {isParsing && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>파일 분석 중...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Uploaded Files List & Summary */}
        {uploadedFiles.length > 0 && !isParsing && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5" />
            <div className="flex-1">
              <p className="text-sm font-medium">업로드 완료: {uploadedFiles[0].name}</p>
              {parsedData && (
                <p className="text-xs mt-1">
                  {parsedData.questions.length}개의 문항, {parsedData.student_answers.length}명의 학생 데이터가 확인되었습니다.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Scoring Config */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <Label className="mb-2 block">점수 설정</Label>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-xs text-gray-500">최소 점수</Label>
            <Input type="number" value={scoreConfig.minScore} onChange={e => setScoreConfig({ ...scoreConfig, minScore: Number(e.target.value) })} />
          </div>
          <div>
            <Label className="text-xs text-gray-500">최대 점수</Label>
            <Input type="number" value={scoreConfig.maxScore} onChange={e => setScoreConfig({ ...scoreConfig, maxScore: Number(e.target.value) })} />
          </div>
          <div>
            <Label className="text-xs text-gray-500">점수 간격</Label>
            <Input type="number" value={scoreConfig.intervals} onChange={e => setScoreConfig({ ...scoreConfig, intervals: Number(e.target.value) })} />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {generateScorePreview().map((s, i) => <Badge key={i} variant="outline">{s}</Badge>)}
        </div>
      </div>
    </div>
  );

  // Effect to trigger search when entering Step 3
  React.useEffect(() => {
    if (currentStep === 3 && parsedData) {
      parsedData.questions.forEach((q, idx) => {
        const qNum = (idx + 1).toString();
        if (questionStatus[qNum] === undefined || questionStatus[qNum] === 'idle') {
          fetchReferenceQuestion(qNum, q.question_text);
        }
      });
    }
  }, [currentStep, parsedData]);

  const renderStep3 = () => (
    <div className="flex flex-col h-full bg-gray-50 -m-6 rounded-lg overflow-hidden">
      <div className="flex-none p-6 border-b bg-white">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg">문항 설정</h3>
            <p className="text-sm text-gray-500">각 문항의 채점 기준을 설정하고 AI 분석을 진행합니다.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {parsedData?.questions.map((q, idx) => {
          const qNum = (idx + 1).toString();
          const config = questionConfigs[qNum] || { keywords: [], rules: [] };
          const status = questionStatus[qNum] || 'idle';
          const isNotFound = status === 'not_found' || status === 'failed';
          const isGenerating = status === 'generating';
          const isLoading = status === 'loading';

          return (
            <Card key={idx} className={`transition-all ${isNotFound || status !== 'found' ? 'border-red-300 ring-2 ring-red-100' : ''}`}>
              <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpandedQuestions(prev => ({ ...prev, [qNum]: !prev[qNum] }))}>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <span className={`transform transition-transform ${expandedQuestions[qNum] ? 'rotate-90' : ''}`}>
                        <ArrowRight className="w-4 h-4" />
                      </span>
                      문항 {qNum}
                      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                      {isGenerating && <span className="text-xs font-normal text-blue-600 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> AI 생성 중...</span>}
                      {status === 'found' && <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100">AI 매칭됨</Badge>}
                      {isNotFound && <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">설정 필요</Badge>}
                    </CardTitle>
                    <p className={`text-sm text-gray-600 mt-1 ${!expandedQuestions[qNum] ? 'line-clamp-1' : ''}`}>{q.question_text}</p>
                  </div>
                </div>
              </CardHeader>
              {expandedQuestions[qNum] && (
              <CardContent className="space-y-6">

                {/* AI Generation Section for Not Found */}
                {isNotFound && (
                  <div className="bg-red-50 p-4 rounded-lg space-y-3 border border-red-100">
                    <div className="text-sm text-red-800 font-medium flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      유사한 문항을 찾을 수 없습니다. AI 채점 기준을 생성하려면 정답을 입력해주세요.
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700">모범 답안 (필수)</Label>
                      <Textarea
                        placeholder="이 문제의 모범 답안을 입력해주세요..."
                        value={manualCorrectAnswers[qNum] || ''}
                        onChange={(e) => setManualCorrectAnswers(prev => ({ ...prev, [qNum]: e.target.value }))}
                        className="bg-white"
                      />
                    </div>
                    <Button
                      onClick={() => handleGenerateAI(qNum, q.question_text)}
                      disabled={!manualCorrectAnswers[qNum] || manualCorrectAnswers[qNum].trim().length < 5}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <Scan className="w-4 h-4 mr-2" />
                      Solvy AI로 채점 기준 생성하기
                    </Button>
                  </div>
                )}

                {/* Standard Configuration UI (Keywords & Rules) */}
                <div className={isNotFound || isGenerating ? 'opacity-50 pointer-events-none filter blur-[1px]' : ''}>
                  {/* Logic Rules Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-base font-bold text-gray-900">Logic Rules *</Label>
                        <p className="text-sm text-gray-500">정답을 판별하는 상세 논리 구조를 설정합니다</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => handleFetchLogicSuggestions(
                            qNum,
                            q.question_text,
                            manualCorrectAnswers[qNum] || q.correct_answer,
                            config.keywords || []
                          )}
                          disabled={logicSuggestLoading[qNum]}
                        >
                          {logicSuggestLoading[qNum] ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Scan className="w-4 h-4 mr-2" />}
                          논리 추천
                        </Button>
                        <Button onClick={() => addGradingRule(qNum)} className="bg-green-600 hover:bg-green-700 text-white">
                          <Plus className="w-4 h-4 mr-2" /> Add Rule
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {logicSuggestions[qNum]?.length > 0 && (
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-blue-800">LLM 추천 규칙</p>
                            <Badge variant="outline">{logicSuggestions[qNum].length}개</Badge>
                          </div>
                          <div className="space-y-2">
                            {logicSuggestions[qNum].map((sugg, sIdx) => (
                              <div key={sIdx} className="bg-white border border-blue-100 rounded-md p-3 flex flex-col gap-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-medium">{sugg.type} / {sugg.logic}</span>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => applyLogicSuggestion(qNum, sugg)}
                                  >
                                    적용
                                  </Button>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {(sugg.keywords || []).map((kw, i) => (
                                    <Badge key={i} variant="secondary">{kw}</Badge>
                                  ))}
                                </div>
                                {sugg.expressions && sugg.expressions.length > 0 && (
                                  <p className="text-xs text-gray-600">표현 예시: {sugg.expressions.join(', ')}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {config.rules.length === 0 && (
                        <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                          <p className="text-gray-400 text-sm">설정된 채점 규칙이 없습니다</p>
                        </div>
                      )}
                      {config.rules.map((rule, ruleIndex) => (
                        <div key={ruleIndex} className="p-4 bg-gray-50 border border-gray-200 rounded-lg group hover:border-blue-200 transition-colors">
                          <div className="grid grid-cols-[1fr_auto] gap-4 items-start mb-4">
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Rule Type</Label>
                                    <Select
                                        value={rule.rule_type}
                                        onValueChange={(v) => updateGradingRule(qNum, ruleIndex, 'rule_type', v)}
                                    >
                                        <SelectTrigger className="bg-white border-gray-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(RULE_METADATA).map(([key, meta]) => (
                                                <SelectItem key={key} value={key}>{meta.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Logic Operator</Label>
                                    <Select
                                        value={rule.logic_operator}
                                        onValueChange={(v) => updateGradingRule(qNum, ruleIndex, 'logic_operator', v)}
                                    >
                                        <SelectTrigger className="bg-white border-gray-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'].map((op) => (
                                                <SelectItem key={op} value={op}>{op}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                             </div>

                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-gray-400 hover:text-red-500 hover:bg-red-50"
                              onClick={() => removeGradingRule(qNum, ruleIndex)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="space-y-1.5 mb-4">
                             <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Keywords</Label>
                             <div className="flex gap-2 mb-2">
                                <Input
                                    placeholder="키워드 입력 + Enter"
                                    className="bg-white h-9"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            const val = e.currentTarget.value.trim();
                                            // Ensure rule.keywords is initialized
                                            const currentKeywords = rule.keywords || [];
                                            if (val && !currentKeywords.includes(val)) {
                                                updateGradingRule(qNum, ruleIndex, 'keywords', [...currentKeywords, val]);
                                                e.currentTarget.value = '';
                                            }
                                        }
                                    }}
                                />
                             </div>
                             <div className="flex flex-wrap gap-1 min-h-[24px]">
                                {(rule.keywords || []).map((v, i) => (
                                    <Badge key={i} variant="secondary" className="px-2 py-0.5 bg-white border border-gray-200 text-xs font-normal">
                                        {v}
                                        <button
                                            onClick={() => updateGradingRule(qNum, ruleIndex, 'keywords', (rule.keywords || []).filter((_, idx) => idx !== i))}
                                            className="ml-1 hover:text-red-500"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                             </div>
                          </div>


                        </div>
                      ))}
                    </div>
                  </div>   <Button
                      type="button"
                      variant="ghost"
                      className="w-full h-12 bg-gray-100/80 hover:bg-gray-200 text-gray-500 font-medium rounded-xl border border-dashed border-gray-300 transition-all flex items-center justify-center gap-2"
                      onClick={() => addGradingRule(qNum)}
                    >
                      <Plus className="w-5 h-5" /> 규칙 추가
                    </Button>
                  </div>
              </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );

  const renderStep4 = () => {
    // Determine list of students
    const students = editedStudentAnswers || [];
    const activeStudent = students.find(s => s.id === selectedStudentId) || students[0];

    // Update selected student if null
    if (!selectedStudentId && students.length > 0) {
      setSelectedStudentId(students[0].id);
    }

    return (
      <div className="flex h-[600px] border rounded-lg overflow-hidden">
        {/* Left: Student List */}
        <div className="w-1/4 border-r bg-gray-50 overflow-y-auto">
          <div className="p-3 border-b bg-white font-medium">학생 목록 ({students.length})</div>
          <div className="space-y-1 p-2">
            {students.map(s => (
              <button
                key={s.id}
                className={`w-full text-left px-3 py-2 rounded text-sm ${selectedStudentId === s.id ? 'bg-blue-100 text-blue-700 font-medium' : 'hover:bg-gray-100'}`}
                onClick={() => setSelectedStudentId(s.id)}
              >
                {s.name} <span className="text-gray-400 text-xs ml-1">({s.id})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Answer Review */}
        <div className="flex-1 bg-white overflow-y-auto p-6">
          {activeStudent ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <div>
                  <h3 className="font-bold text-lg">{activeStudent.name}</h3>
                  <p className="text-sm text-gray-500">학번: {activeStudent.id}</p>
                </div>
              </div>

              <div className="space-y-6">
                {parsedData?.questions.map((q, idx) => {
                  const qNum = (idx + 1).toString();
                  const answer = activeStudent.questions[qNum] || '';

                  return (
                    <div key={idx} className="space-y-2">
                      <Label className="text-base font-medium">문항 {qNum}</Label>
                      <p className="text-sm text-gray-600 mb-2">{q.question_text}</p>
                      <Textarea
                        value={answer}
                        onChange={(e) => {
                          const newText = e.target.value;
                          const newStudents = students.map(s => {
                            if (s.id === activeStudent.id) {
                              return {
                                ...s,
                                questions: { ...s.questions, [qNum]: newText }
                              };
                            }
                            return s;
                          });
                          setEditedStudentAnswers(newStudents);
                        }}
                        className="min-h-[100px]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              검토할 학생을 선택하세요
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <Card className="w-full flex flex-col shadow-sm border bg-white">
        {/* Helper Modals */}
        {showExcelExample && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-10">
            <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
              <CardHeader><CardTitle>Excel 작성 예시</CardTitle></CardHeader>
              <CardContent>
                <img src="/lovable-uploads/daf74692-cd5f-41d6-a359-8d0e1afc2c80.png" className="w-full rounded border mb-4" />
                <Button onClick={() => setShowExcelExample(false)}>닫기</Button>
              </CardContent>
            </Card>
          </div>
        )}

        {showScanExample && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-10">
            <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
              <CardHeader><CardTitle>스캔 가이드</CardTitle></CardHeader>
              <CardContent>
                <p className="mb-4">스캔 파일은 선명하고 대비가 뚜렷하며 올바르게 정렬되어 있어야 합니다.</p>
                <Button onClick={() => setShowScanExample(false)}>닫기</Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <Card className="w-full max-w-md bg-white">
              <CardHeader>
                <CardTitle>
                  {userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0
                    ? '임시 저장 (크레딧 부족)'
                    : (assignmentId ? '과제 수정 및 채점 시작' : '과제 생성 및 채점 시작')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p>
                    {userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0
                      ? '보유 크레딧이 부족하여 과제를 임시 저장합니다. 나중에 크레딧을 충전하고 채점을 시작할 수 있습니다.'
                      : (assignmentId ? '과제 수정을 완료하고 채점을 시작하시겠습니까?' : '과제 생성을 완료하고 채점을 시작하시겠습니까?')}
                  </p>

                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">현재 보유 크레딧:</span>
                      <span className="font-bold">{(userCredit || 0).toLocaleString()} C</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>예상 차감 크레딧:</span>
                      <span className="font-bold">
                        - {((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)).toLocaleString()} C
                        <span className="text-xs text-gray-500 font-normal ml-1">
                          ({parsedData?.questions.length}문항 × {parsedData?.student_answers.length}명)
                        </span>
                      </span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between">
                      <span className="text-gray-900 font-bold">잔여 예정 크레딧:</span>
                      <span className={`font-bold ${userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0 ? 'text-red-600' : 'text-blue-600'}`}>
                        {(userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0))).toLocaleString()} C
                      </span>
                    </div>
                    {userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0 && (
                      <p className="text-xs text-red-600 mt-2 font-bold select-none">
                        ⚠️ 크레딧이 부족하여 채점을 시작할 수 없습니다. 임시 저장만 가능합니다.
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setShowConfirmation(false)}>취소</Button>
                  <Button
                    onClick={handleConfirmSubmit}
                    disabled={isSubmitting}
                    variant={userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0 ? "secondary" : "default"}
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                      userCredit - ((parsedData?.questions.length || 0) * (parsedData?.student_answers.length || 0)) < 0
                        ? '임시 저장하기'
                        : '확인'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Wizard Header */}
        <CardHeader className="border-b bg-white rounded-t-lg">
          <div className="flex items-center justify-between mb-4">
            <CardTitle>과제 생성</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}><X className="w-4 h-4" /></Button>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center justify-between px-8">
            {['기본 정보', '파일 및 설정', '문항 설정', '검토'].map((label, idx) => {
              const stepNum = idx + 1;
              const isActive = currentStep >= stepNum;
              return (
                <div key={idx} className="flex flex-col items-center z-10 relative">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {stepNum}
                  </div>
                  <span className={`text-xs font-medium ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>{label}</span>
                </div>
              );
            })}
            {/* Progress Bar Background */}
            <div className="absolute left-0 w-full top-[4.5rem] px-12 h-[2px] -z-0">
              <div className="w-full h-full bg-gray-200"></div>
            </div>
          </div>
        </CardHeader>

        {/* Wizard Content */}
        <CardContent className="flex-1 overflow-y-auto p-6 bg-white min-h-[500px]">
          <div className="max-w-5xl mx-auto">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>
        </CardContent>

        {/* Wizard Footer */}
        {/* Wizard Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => {
              if (currentStep > 1) setCurrentStep(c => c - 1);
              else onCancel();
            }}
            disabled={isSubmitting}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {currentStep === 1 ? '취소' : '이전 단계'}
          </Button>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-gray-300 text-gray-600 hover:bg-gray-100"
              onClick={handleDraftSave}
              disabled={isSubmitting}
            >
              임시 저장
            </Button>

            <Button
              onClick={() => {
                if (currentStep < 4) {
                  if (currentStep === 1 && !formData.title) {
                    toast({ title: "필수 항목", description: "과제명을 입력해주세요.", variant: "destructive" });
                    return;
                  }
                  if (currentStep === 2 && !parsedData) {
                    toast({ title: "필수 항목", description: "파일을 업로드해주세요.", variant: "destructive" });
                    return;
                  }
                  if (currentStep === 3) {
                      // Validation: All questions must have at least 1 rule, and all rules must have at least 1 keyword
                      const invalidQuestions = parsedData?.questions.map((q, idx) => {
                          const qNum = (idx + 1).toString();
                          const config = questionConfigs[qNum] || { keywords: [], rules: [] };
                          
                          if (config.rules.length === 0) {
                              return `문항 ${qNum}: 최소 1개의 채점 규칙이 필요합니다.`;
                          }
                          
                          const invalidRules = config.rules.some(r => !r.keywords || r.keywords.length === 0);
                          if (invalidRules) {
                              return `문항 ${qNum}: 모든 규칙에는 최소 1개의 키워드가 필요합니다.`;
                          }
                          
                          return null;
                      }).filter(Boolean) || [];

                      if (invalidQuestions.length > 0) {
                          toast({ 
                              title: "설정 미완료", 
                              description: invalidQuestions[0], // Show first error
                              variant: "destructive" 
                          });
                          return;
                      }
                  }
                  setCurrentStep(c => c + 1);
                } else {
                  // Fetch profile to get credit balance before showing confirmation
                  profileService.getProfile().then(profile => {
                    setUserCredit(profile.remaining_tokens || 0);
                    setShowConfirmation(true);
                  });
                }
              }}
              disabled={isSubmitting}
              className={currentStep === 4 ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {currentStep === 4 ? (
                <>{assignmentId ? '수정 및 채점 시작' : '과제 생성'} <Save className="w-4 h-4 ml-2" /></>
              ) : (
                <>다음 단계 <ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AssignmentCreateForm;
