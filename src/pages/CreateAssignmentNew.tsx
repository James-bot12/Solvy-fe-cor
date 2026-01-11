import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Minus, Upload, Image, FileText, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { saveJSON } from '@/utils/localStorageManager';

interface Class {
  id: string;
  name: string;
  grade: number;
  school_name: string;
  total_students: number;
}

interface Question {
  id?: string;
  question_number: number;
  context_text: string;
  question_text: string;
  question_image_url?: string;
  max_score: number;
  sub_questions: SubQuestion[];
}

interface SubQuestion {
  sub_number: string;
  question_text: string;
  max_score: number;
}

const CreateAssignmentNew = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([
    {
      question_number: 1,
      context_text: '',
      question_text: '',
      max_score: 10,
      sub_questions: []
    }
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, [user]);

  const fetchClasses = async () => {
    if (!user) return;
    
    try {
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('*')
        .eq('teacher_id', user.id)
        .order('name');

      if (classError || !classData || classData.length === 0) {
        // Sample class data
        const sampleClasses: Class[] = [
          {
            id: 'class-1',
            name: 'Class 3',
            grade: 1,
            school_name: 'Example High School',
            total_students: 28
          },
          {
            id: 'class-2',
            name: 'Class 5',
            grade: 2,
            school_name: 'Example High School',
            total_students: 32
          }
        ];
        setClasses(sampleClasses);
        return;
      }

      // Get student counts for each class
      const classesWithCounts = await Promise.all(
        classData.map(async (cls) => {
          const { count } = await supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('class_id', cls.id);
          
          return { ...cls, total_students: count || 0 };
        })
      );

      setClasses(classesWithCounts);
    } catch (error) {
      console.error('Fetch error:', error);
      // Sample data on error
      const sampleClasses: Class[] = [
        {
          id: 'class-1',
          name: 'Class 3',
          grade: 1,
          school_name: 'Example High School',
          total_students: 28
        }
      ];
      setClasses(sampleClasses);
    }
  };

  const addQuestion = () => {
    const newQuestionNumber = Math.max(...questions.map(q => q.question_number)) + 1;
    setQuestions([...questions, {
      question_number: newQuestionNumber,
      context_text: '',
      question_text: '',
      max_score: 10,
      sub_questions: []
    }]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const addSubQuestion = (questionIndex: number) => {
    const updated = [...questions];
    const currentSubQuestions = updated[questionIndex].sub_questions;
    const nextSubNumber = currentSubQuestions.length === 0 
      ? `${updated[questionIndex].question_number}-1`
      : `${updated[questionIndex].question_number}-${currentSubQuestions.length + 1}`;
    
    updated[questionIndex].sub_questions.push({
      sub_number: nextSubNumber,
      question_text: '',
      max_score: 5
    });
    setQuestions(updated);
  };

  const removeSubQuestion = (questionIndex: number, subIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].sub_questions = updated[questionIndex].sub_questions.filter((_, i) => i !== subIndex);
    setQuestions(updated);
  };

  const updateSubQuestion = (questionIndex: number, subIndex: number, field: string, value: any) => {
    const updated = [...questions];
    updated[questionIndex].sub_questions[subIndex] = {
      ...updated[questionIndex].sub_questions[subIndex],
      [field]: value
    };
    setQuestions(updated);
  };

  const handleImageUpload = async (questionIndex: number, file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `question-${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('assignment-files')
        .upload(`question-images/${fileName}`, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('assignment-files')
        .getPublicUrl(data.path);

      updateQuestion(questionIndex, 'question_image_url', publicUrl);
      
      toast({
        title: "Success",
        description: "Image uploaded successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload image.",
        variant: "destructive"
      });
    }
  };

  const handleClassToggle = (classId: string) => {
    setSelectedClassIds(prev => 
      prev.includes(classId)
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    );
  };

  const handleSubmit = async () => {
    if (!title || !subject || selectedClassIds.length === 0 || questions.length === 0) {
      toast({
        title: "Input Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // TEMP save to local storage
      // save assignment
      saveJSON('create-assignment-new_assignment', { title, description, subject, created_by: user?.id });

      // save questions
      const questionsToInsert_localStorage = questions.flatMap(q => {
        const mainQuestion = {
          assignment_id: 1,
          question_number: q.question_number,
          question_text: q.question_text,
          context_text: q.context_text,
          question_image_url: q.question_image_url,
          max_score: q.max_score
        };

        const subQuestions = q.sub_questions.map(sq => ({
          assignment_id: 1,
          question_number: parseFloat(sq.sub_number),
          question_text: sq.question_text,
          context_text: q.context_text,
          max_score: sq.max_score
        }));

        return [mainQuestion, ...subQuestions];
      });
      saveJSON('create-assignment-new_questions', questionsToInsert_localStorage);

      // save student assignments
      const studentAssignments_localStorage = [];
      
      const students_localStorage = [
        { id: 1},
        { id: 2},
        { id: 3},
      ];

      studentAssignments_localStorage.push(...students_localStorage.map(student => ({
        assignment_id: 1,
        student_id: student.id,
        due_date: dueDate || null,
        status: 'assigned'
      })));

      saveJSON('create-assignment-new_student_assignments', studentAssignments_localStorage);



      // Create assignment
      const { data: assignment, error: assignmentError } = await supabase
        .from('assignments')
        .insert({
          title,
          description,
          subject,
          created_by: user?.id
        })
        .select()
        .single();

      if (assignmentError) throw assignmentError;

      // Create questions
      const questionsToInsert = questions.flatMap(q => {
        const mainQuestion = {
          assignment_id: assignment.id,
          question_number: q.question_number,
          question_text: q.question_text,
          context_text: q.context_text,
          question_image_url: q.question_image_url,
          max_score: q.max_score
        };

        const subQuestions = q.sub_questions.map(sq => ({
          assignment_id: assignment.id,
          question_number: parseFloat(sq.sub_number),
          question_text: sq.question_text,
          context_text: q.context_text,
          max_score: sq.max_score
        }));

        return [mainQuestion, ...subQuestions];
      });

      

      const { error: questionsError } = await supabase
        .from('assignment_questions')
        .insert(questionsToInsert);

      if (questionsError) throw questionsError;

      // Assign to selected classes
      const studentAssignments = [];
      
      for (const classId of selectedClassIds) {
        const { data: students } = await supabase
          .from('students')
          .select('id')
          .eq('class_id', classId);

        if (students) {
          studentAssignments.push(...students.map(student => ({
            assignment_id: assignment.id,
            student_id: student.id,
            due_date: dueDate || null,
            status: 'assigned'
          })));
        }
      }

      if (studentAssignments.length > 0) {
        const { error: assignError } = await supabase
          .from('student_assignments')
          .insert(studentAssignments);

        if (assignError) throw assignError;
      }

      toast({
        title: "Success",
        description: `Assignment created successfully. Assigned to ${studentAssignments.length} students.`
      });

      navigate('/auto-grading');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create assignment.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileText className="w-8 h-8" />
          Create New Assignment
        </h1>
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Assignment Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Midterm Essay Assessment"
              />
            </div>
            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Korean">Korean</SelectItem>
                  <SelectItem value="Mathematics">Mathematics</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Science">Science</SelectItem>
                  <SelectItem value="Social Studies">Social Studies</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Assignment Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter assignment description"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="due-date">Due Date</Label>
            <Input
              id="due-date"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Class Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Class Selection *</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {classes.map((cls) => (
              <div key={cls.id} className="flex items-center space-x-2 p-3 border rounded-lg">
                <Checkbox
                  id={cls.id}
                  checked={selectedClassIds.includes(cls.id)}
                  onCheckedChange={() => handleClassToggle(cls.id)}
                />
                <label htmlFor={cls.id} className="flex-1 cursor-pointer">
                  <div className="font-medium">{cls.school_name} - {cls.name}</div>
                  <div className="text-sm text-muted-foreground">
                    Grade {cls.grade} • {cls.total_students} students
                  </div>
                </label>
              </div>
            ))}
          </div>
          {selectedClassIds.length > 0 && (
            <div className="mt-3 p-3 bg-muted rounded-lg">
              <div className="text-sm font-medium">
                Selected classes: {selectedClassIds.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Total students: {classes
                  .filter(cls => selectedClassIds.includes(cls.id))
                  .reduce((sum, cls) => sum + cls.total_students, 0)}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Question Structure</CardTitle>
            <Button onClick={addQuestion}>
              <Plus className="w-4 h-4 mr-2" />
              Add Question
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {questions.map((question, questionIndex) => (
            <div key={questionIndex} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Question {question.question_number}</h3>
                {questions.length > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeQuestion(questionIndex)}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div>
                <Label>Context</Label>
                <Textarea
                  value={question.context_text}
                  onChange={(e) => updateQuestion(questionIndex, 'context_text', e.target.value)}
                  placeholder="Enter question context or background information"
                  rows={3}
                />
              </div>

              <div>
                <Label>Question</Label>
                <Textarea
                  value={question.question_text}
                  onChange={(e) => updateQuestion(questionIndex, 'question_text', e.target.value)}
                  placeholder="Enter question content"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Points</Label>
                  <Input
                    type="number"
                    value={question.max_score}
                    onChange={(e) => updateQuestion(questionIndex, 'max_score', parseInt(e.target.value))}
                    min="1"
                  />
                </div>
                <div>
                  <Label>Upload Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(questionIndex, file);
                    }}
                  />
                </div>
              </div>

              {question.question_image_url && (
                <div>
                  <img 
                    src={question.question_image_url} 
                    alt="Question image" 
                    className="max-w-full h-auto border rounded"
                  />
                </div>
              )}

              {/* Sub Questions */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label>Sub-questions</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addSubQuestion(questionIndex)}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Sub-question
                  </Button>
                </div>

                {question.sub_questions.map((subQuestion, subIndex) => (
                  <div key={subIndex} className="flex gap-3 items-end mb-3">
                    <div className="flex-1">
                      <Label>Sub-question {subQuestion.sub_number}</Label>
                      <Input
                        value={subQuestion.question_text}
                        onChange={(e) => updateSubQuestion(questionIndex, subIndex, 'question_text', e.target.value)}
                        placeholder="Sub-question content"
                      />
                    </div>
                    <div className="w-24">
                      <Label>Points</Label>
                      <Input
                        type="number"
                        value={subQuestion.max_score}
                        onChange={(e) => updateSubQuestion(questionIndex, subIndex, 'max_score', parseInt(e.target.value))}
                        min="1"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeSubQuestion(questionIndex, subIndex)}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => navigate('/auto-grading')}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          <Send className="w-4 h-4 mr-2" />
          {loading ? 'Creating...' : 'Create Assignment'}
        </Button>
      </div>
    </div>
  );
};

export default CreateAssignmentNew;