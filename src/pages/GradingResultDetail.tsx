import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Search, ChevronLeft, CheckCircle, Clock, Save, Edit2, Sparkles, X } from 'lucide-react';
import { gradingService, StudentResult, StudentResultDetailData } from '@/services/gradingService';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const GradingResultDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [students, setStudents] = useState<StudentResult[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState<number | string | null>(null);
    const [studentDetail, setStudentDetail] = useState<StudentResultDetailData | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const { toast } = useToast();

    // Summary editing state
    const [isEditingSummary, setIsEditingSummary] = useState(false);
    const [editedFeedback, setEditedFeedback] = useState('');
    const [editedTeacherNotes, setEditedTeacherNotes] = useState('');
    const [isUpdatingSummary, setIsUpdatingSummary] = useState(false);

    // Answer editing state
    const [editingAnswerId, setEditingAnswerId] = useState<number | null>(null);
    const [editedAnswerScore, setEditedAnswerScore] = useState<number>(0);
    const [editedAnswerFeedback, setEditedAnswerFeedback] = useState('');
    const [isUpdatingAnswer, setIsUpdatingAnswer] = useState(false);

    useEffect(() => {
        if (id) {
            fetchSessionResults(id);
        }
    }, [id]);

    useEffect(() => {
        if (selectedStudentId) {
            fetchStudentDetail(selectedStudentId);
        }
    }, [selectedStudentId]);

    const fetchSessionResults = async (sessionId: string) => {
        try {
            setLoading(true);
            const data = await gradingService.getSessionResults(sessionId);
            setStudents(data);
            if (data.length > 0) {
                // Select first student by default
                setSelectedStudentId(data[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch session results:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentDetail = async (resultId: number | string) => {
        try {
            setDetailLoading(true);
            const data = await gradingService.getStudentResultDetail(resultId);
            setStudentDetail(data);

            // Initialize summary edit states
            setEditedFeedback(data.summary.feedback || '');
            setEditedTeacherNotes(data.summary.teacher_notes || '');
            setIsEditingSummary(false);
            setEditingAnswerId(null);
        } catch (error) {
            console.error('Failed to fetch student detail:', error);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleUpdateSummary = async () => {
        if (!selectedStudentId || !studentDetail) return;

        try {
            setIsUpdatingSummary(true);
            await gradingService.updateGradingResult(selectedStudentId, {
                feedback: editedFeedback,
                teacher_notes: editedTeacherNotes
            });

            toast({
                title: "업데이트 완료",
                description: "총평과 교사 메모가 업데이트되었습니다.",
            });

            setIsEditingSummary(false);
            // Refresh detail
            fetchStudentDetail(selectedStudentId);
        } catch (error) {
            console.error('Failed to update summary:', error);
            toast({
                title: "업데이트 실패",
                description: "총평 업데이트 중 오류가 발생했습니다.",
                variant: "destructive"
            });
        } finally {
            setIsUpdatingSummary(false);
        }
    };

    const handleStartEditAnswer = (detail: any) => {
        setEditingAnswerId(detail.answer_id);
        setEditedAnswerScore(Number(detail.normalized_score) || 0);
        setEditedAnswerFeedback(detail.feedback || '');
    };

    const handleUpdateAnswer = async (answerId: number) => {
        try {
            setIsUpdatingAnswer(true);
            await gradingService.updateStudentAnswer(answerId, {
                normalized_score: editedAnswerScore,
                feedback: editedAnswerFeedback
            });

            toast({
                title: "채점 업데이트 완료",
                description: "학생의 점수와 피드백이 업데이트되었습니다.",
            });

            setEditingAnswerId(null);
            // Refresh detail to get updated total score and answers
            if (selectedStudentId) {
                fetchStudentDetail(selectedStudentId);
                // Also refresh student list to update total scores
                if (id) fetchSessionResults(id);
            }
        } catch (error) {
            console.error('Failed to update answer:', error);
            toast({
                title: "업데이트 실패",
                description: "채점 결과 업데이트 중 오류가 발생했습니다.",
                variant: "destructive"
            });
        } finally {
            setIsUpdatingAnswer(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.student_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getScoreColor = (score: number) => {
        if (score >= 90) return 'text-green-600';
        if (score >= 70) return 'text-blue-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <div className="h-[calc(100vh-200px)] flex flex-col space-y-4">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/grading-analysis')}>
                    <ChevronLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">채점 결과 상세</h1>
                    <p className="text-muted-foreground">학생별 상세 채점 결과 및 피드백을 확인하세요.</p>
                </div>
            </div>

            <div className="flex h-full gap-6">
                {/* Left Panel: Student List */}
                <div className="w-1/3 min-w-[300px] flex flex-col space-y-4">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="학생 이름 검색..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Card className="flex-1 overflow-hidden flex flex-col">
                        <CardHeader className="py-4 px-6 bg-muted/30">
                            <CardTitle className="text-sm font-medium">학생 목록 ({filteredStudents.length})</CardTitle>
                        </CardHeader>
                        <ScrollArea className="flex-1">
                            <div className="divide-y">
                                {filteredStudents.map((student) => (
                                    <div
                                        key={student.id}
                                        className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${selectedStudentId === student.id ? 'bg-muted border-l-4 border-l-primary' : ''}`}
                                        onClick={() => setSelectedStudentId(student.id)}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-medium">{student.student_name}</span>
                                            <Badge variant={student.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                                                {student.status === 'completed' ? '완료' : '진행중'}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                                            <span>
                                                총점: <span className={`font-semibold ${getScoreColor(Number(student.total_score))}`}>{student.total_score}</span>
                                            </span>
                                            {student.completed_at && (
                                                <span className="text-xs">{new Date(student.completed_at).toLocaleDateString()}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </Card>
                </div>

                {/* Right Panel: Detail View */}
                <div className="flex-1 flex flex-col min-w-0">
                    {detailLoading ? (
                        <Card className="h-full flex items-center justify-center">
                            <div className="flex flex-col items-center gap-2">
                                <Clock className="h-8 w-8 animate-spin text-muted-foreground" />
                                <p className="text-muted-foreground">결과를 불러오는 중...</p>
                            </div>
                        </Card>
                    ) : studentDetail ? (
                        <ScrollArea className="h-full pr-4">
                            <div className="space-y-6 pb-10">
                                {/* Summary Card */}
                                <Card>
                                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-2xl">{studentDetail.student_name} 학생 결과</CardTitle>
                                                <CardDescription className="mt-1">
                                                    채점 완료일: {studentDetail.summary.completed_at ? new Date(studentDetail.summary.completed_at).toLocaleString() : '-'}
                                                </CardDescription>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-muted-foreground">총점</p>
                                                <p className={`text-4xl font-bold ${getScoreColor(Number(studentDetail.summary.total_score))}`}>
                                                    {Number(studentDetail.summary.total_score).toFixed(0)}
                                                </p>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-4">
                                        <div className="bg-muted/30 p-4 rounded-lg border">
                                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                총평
                                            </h4>
                                            {isEditingSummary ? (
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="summary-feedback">AI 총평 피드백</Label>
                                                        <Textarea
                                                            id="summary-feedback"
                                                            value={editedFeedback}
                                                            onChange={(e) => setEditedFeedback(e.target.value)}
                                                            rows={4}
                                                            className="bg-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="teacher-notes">교사 메모 (비공개)</Label>
                                                        <Textarea
                                                            id="teacher-notes"
                                                            value={editedTeacherNotes}
                                                            onChange={(e) => setEditedTeacherNotes(e.target.value)}
                                                            rows={2}
                                                            placeholder="학생에 대한 추가 메모를 남겨주세요."
                                                            className="bg-white"
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <p className="text-sm leading-relaxed">{studentDetail.summary.feedback || '총평이 없습니다.'}</p>
                                                    {studentDetail.summary.teacher_notes && (
                                                        <div className="pt-2 border-t border-dashed">
                                                            <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">교사 메모</p>
                                                            <p className="text-sm text-muted-foreground italic">{studentDetail.summary.teacher_notes}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex justify-end gap-2 pt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                                                onClick={async () => {
                                                    if (!selectedStudentId) return;
                                                    try {
                                                        toast({ title: "AI 생성 중", description: "총평을 생성하고 있습니다..." });
                                                        const res = await gradingService.generateOverallFeedback(selectedStudentId);
                                                        setEditedFeedback(res.data.feedback);
                                                        setIsEditingSummary(true); // Open edit mode to show result
                                                        toast({ title: "생성 완료", description: "AI 총평이 생성되었습니다." });
                                                        // Refresh detail to get updated data if it saves automatically
                                                        fetchStudentDetail(selectedStudentId);
                                                    } catch (e) {
                                                        console.error(e);
                                                        toast({ title: "실패", description: "AI 총평 생성에 실패했습니다.", variant: "destructive" });
                                                    }
                                                }}
                                            >
                                                <Sparkles className="h-4 w-4" />
                                                Get Insight From AI
                                            </Button>

                                            {isEditingSummary ? (
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setIsEditingSummary(false)}
                                                        disabled={isUpdatingSummary}
                                                    >
                                                        취소
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        className="gap-2"
                                                        onClick={handleUpdateSummary}
                                                        disabled={isUpdatingSummary}
                                                    >
                                                        {isUpdatingSummary ? (
                                                            <Clock className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Save className="h-4 w-4" />
                                                        )}
                                                        저장
                                                    </Button>
                                                </>
                                            ) : (
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    className="gap-2"
                                                    onClick={() => setIsEditingSummary(true)}
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                    수정하기
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Questions Accordion */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>문항별 상세 분석</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Accordion type="single" collapsible className="w-full">
                                            {studentDetail.details.map((detail, index) => (
                                                <AccordionItem key={detail.answer_id} value={`item-${detail.answer_id}`}>
                                                    <AccordionTrigger className="hover:no-underline">
                                                        <div className="flex items-center justify-between w-full pr-4">
                                                            <div className="flex items-center gap-3 text-left">
                                                                <Badge variant="outline" className="h-6 w-6 rounded-full p-0 flex items-center justify-center shrink-0">
                                                                    {index + 1}
                                                                </Badge>
                                                                <span className="font-medium line-clamp-1 flex-1">{detail.question_text}</span>
                                                            </div>
                                                            <div className="flex items-center gap-4 shrink-0">
                                                                {editingAnswerId === detail.answer_id ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <Input
                                                                            type="number"
                                                                            value={editedAnswerScore}
                                                                            onChange={(e) => setEditedAnswerScore(Number(e.target.value))}
                                                                            className="w-20 h-8"
                                                                            min={0}
                                                                            max={100}
                                                                        />
                                                                        <span className="text-sm font-medium">점</span>
                                                                    </div>
                                                                ) : (
                                                                    <Badge variant={Number(detail.normalized_score) >= 100 ? 'default' : 'secondary'}>
                                                                        {Number(detail.normalized_score).toFixed(0)}점
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="pt-4 px-1 space-y-6">
                                                        <div className="grid md:grid-cols-2 gap-6">
                                                            <div className="space-y-4">
                                                                <div>
                                                                    <p className="text-sm font-semibold text-muted-foreground mb-1">학생 답안</p>
                                                                    <div className="p-3 bg-muted/40 rounded-md text-sm min-h-[80px]">
                                                                        {detail.answer_text}
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-semibold text-muted-foreground mb-1">모범 답안</p>
                                                                    <div className="p-3 bg-blue-50/50 text-blue-900 rounded-md text-sm">
                                                                        {detail.correct_answer}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-4">
                                                                <div>
                                                                    <p className="text-sm font-semibold text-muted-foreground mb-2">Rule-Based Analysis</p>
                                                                    <div className="space-y-3">

                                                                        {detail.logic_rules && detail.logic_rules.length > 0 ? (
                                                                            detail.logic_rules.map((ruleDef, idx) => {
                                                                                // Find corresponding result
                                                                                // Prefer matching by ruleIndex if available in rules_applied, else fallback to index
                                                                                const appliedRule = detail.rules_applied?.find(r => r.ruleIndex === idx) || detail.rules_applied?.[idx];
                                                                                
                                                                                // Fallback for legacy data or loose typing
                                                                                // Use definition type/logic first, fallback to applied
                                                                                const rTypeRaw = ruleDef.rule_type || ruleDef.type || appliedRule?.rule_type || appliedRule?.type || 'Unknown';
                                                                                const rType = rTypeRaw.replace(/_/g, ' '); // Remove underscores
                                                                                
                                                                                const rLogic = ruleDef.logic_operator || ruleDef.logic || appliedRule?.logic_operator || appliedRule?.logic || 'AND';
                                                                                
                                                                                // Start passed as undefined/null if no applied rule found
                                                                                const isPassed = appliedRule?.passed;
                                                                                
                                                                                // Expected keywords come from definition
                                                                                const ruleKeywords = ruleDef.keywords || appliedRule?.keywords || [];
                                                                                
                                                                                // Matched keywords come from applied result
                                                                                const matchedKw = appliedRule?.matched_keywords || appliedRule?.matchedKeywords || [];

                                                                                return (
                                                                                    <div key={idx} className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                                                                                        <div className="flex items-center justify-between mb-2">
                                                                                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                                                                                                {rType} <span className="text-gray-400">({rLogic})</span>
                                                                                            </span>
                                                                                            {isPassed !== undefined && (
                                                                                                isPassed ? (
                                                                                                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200 gap-1 pl-1 pr-2">
                                                                                                        <CheckCircle className="w-3 h-3" /> Passed
                                                                                                    </Badge>
                                                                                                ) : (
                                                                                                    <Badge variant="outline" className="bg-red-50 text-red-600 border-red-100 gap-1 pl-1 pr-2">
                                                                                                        <X className="w-3 h-3" /> Failed
                                                                                                    </Badge>
                                                                                                )
                                                                                            )}
                                                                                        </div>
                                                                                        <div className="flex flex-wrap gap-1.5">
                                                                                            {ruleKeywords.map((k, i) => {
                                                                                                const isMatched = matchedKw.includes(k);
                                                                                                return (
                                                                                                    <Badge
                                                                                                        key={i}
                                                                                                        variant={isMatched ? 'default' : 'outline'}
                                                                                                        className={isMatched 
                                                                                                            ? 'bg-green-600 hover:bg-green-700 text-white border-transparent text-[10px] px-1.5' 
                                                                                                            : 'text-gray-400 border-gray-200 bg-white text-[10px] px-1.5'}
                                                                                                    >
                                                                                                        {k}
                                                                                                    </Badge>
                                                                                                );
                                                                                            })}
                                                                                            {ruleKeywords.length === 0 && <span className="text-xs text-gray-400 italic">No specific keywords</span>}
                                                                                        </div>
                                                                                    </div>
                                                                                );
                                                                            })
                                                                        ) : (
                                                                            <p className="text-sm text-gray-400 italic">No specific rules applied.</p>
                                                                        )}
                                                                    </div>
                                                                </div>



                                                                {detail.feedback && (
                                                                    <div>
                                                                        <p className="text-sm font-semibold text-muted-foreground mb-1">AI 피드백</p>
                                                                        {editingAnswerId === detail.answer_id ? (
                                                                            <Textarea
                                                                                value={editedAnswerFeedback}
                                                                                onChange={(e) => setEditedAnswerFeedback(e.target.value)}
                                                                                rows={3}
                                                                                className="text-sm bg-white"
                                                                            />
                                                                        ) : (
                                                                            <div className="text-sm text-gray-700 bg-yellow-50/50 p-3 rounded-md border border-yellow-100">
                                                                                {detail.feedback.split('\n').map((line, i) => (
                                                                                    <p key={i} className="mb-1 last:mb-0">{line}</p>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                <div className="flex justify-end gap-2 pt-2">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-8 gap-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                                                                        onClick={async () => {
                                                                            try {
                                                                                toast({ title: "AI 생성 중", description: "피드백을 생성하고 있습니다..." });
                                                                                const res = await gradingService.generateQuestionFeedback(detail.answer_id);
                                                                                
                                                                                // If editing, update editor, otherwise reload
                                                                                if (editingAnswerId === detail.answer_id) {
                                                                                    setEditedAnswerFeedback(res.data.feedback);
                                                                                } else {
                                                                                    handleStartEditAnswer({
                                                                                        ...detail,
                                                                                        feedback: res.data.feedback
                                                                                    });
                                                                                    // Also refresh background to persist
                                                                                    if (selectedStudentId) fetchStudentDetail(selectedStudentId);
                                                                                }
                                                                                
                                                                                toast({ title: "생성 완료", description: "AI 피드백이 생성되었습니다." });
                                                                            } catch (e) {
                                                                                console.error(e);
                                                                                toast({ title: "실패", description: "AI 피드백 생성에 실패했습니다.", variant: "destructive" });
                                                                            }
                                                                        }}
                                                                    >
                                                                        <Sparkles className="h-3 w-3" />
                                                                        AI Insight
                                                                    </Button>

                                                                    {editingAnswerId === detail.answer_id ? (
                                                                        <>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="sm"
                                                                                className="h-8"
                                                                                onClick={() => setEditingAnswerId(null)}
                                                                                disabled={isUpdatingAnswer}
                                                                            >
                                                                                취소
                                                                            </Button>
                                                                            <Button
                                                                                size="sm"
                                                                                className="h-8 gap-2"
                                                                                onClick={() => handleUpdateAnswer(detail.answer_id)}
                                                                                disabled={isUpdatingAnswer}
                                                                            >
                                                                                {isUpdatingAnswer ? (
                                                                                    <Clock className="h-3 w-3 animate-spin" />
                                                                                ) : (
                                                                                    <Save className="h-3 w-3" />
                                                                                )}
                                                                                저장
                                                                            </Button>
                                                                        </>
                                                                    ) : (
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 gap-2"
                                                                            onClick={() => handleStartEditAnswer(detail)}
                                                                        >
                                                                            <Edit2 className="h-3 w-3" />
                                                                            수정
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </CardContent>
                                </Card>
                            </div>
                        </ScrollArea>
                    ) : (
                        <div className="h-full flex items-center justify-center text-muted-foreground">
                            학생을 선택하여 상세 결과를 확인하세요.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GradingResultDetail;
