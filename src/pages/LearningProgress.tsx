import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Star, Trophy, BookOpen, Target, Award, Download, ExternalLink } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface StudentProgress {
  id: string;
  total_assignments_completed: number;
  total_experience_points: number;
  current_level: number;
  weekly_study_hours: number;
  monthly_study_hours: number;
  last_activity_at: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  achieved: boolean;
  achievedAt?: string;
}

interface LearningMaterial {
  id: string;
  title: string;
  type: 'video' | 'document' | 'exercise';
  subject: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  url: string;
}

const LearningProgress = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [learningMaterials, setLearningMaterials] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProgressData();
      loadAchievements();
      loadLearningMaterials();
    }
  }, [user]);

  const fetchProgressData = async () => {
    try {
      const { data, error } = await supabase
        .from('student_progress')
        .select('*')
        .eq('student_id', user?.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching progress:', error);
      } else {
        setProgress(data);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAchievements = () => {
    // Temporary data - should fetch from database in reality
    const mockAchievements: Achievement[] = [
      {
        id: '1',
        title: 'First Step',
        description: 'Complete first assignment',
        icon: '🎯',
        achieved: true,
        achievedAt: '2024-01-15'
      },
      {
        id: '2',
        title: 'Continuous Learner',
        description: 'Study for 3 consecutive days',
        icon: '🔥',
        achieved: false
      },
      {
        id: '3',
        title: 'High Scorer',
        description: 'Achieve 90+ points 5 times',
        icon: '⭐',
        achieved: false
      },
      {
        id: '4',
        title: 'Learning Enthusiast',
        description: 'Study more than 20 hours per month',
        icon: '📚',
        achieved: false
      }
    ];
    setAchievements(mockAchievements);
  };

  const loadLearningMaterials = () => {
    // Temporary data - should fetch from AI recommendation system in reality
    const mockMaterials: LearningMaterial[] = [
      {
        id: '1',
        title: 'Math Basic Concepts Review',
        type: 'document',
        subject: 'Mathematics',
        difficulty: 'beginner',
        url: '#'
      },
      {
        id: '2',
        title: 'English Grammar Lecture Video',
        type: 'video',
        subject: 'English',
        difficulty: 'intermediate',
        url: '#'
      },
      {
        id: '3',
        title: 'Science Experiment Simulation',
        type: 'exercise',
        subject: 'Science',
        difficulty: 'advanced',
        url: '#'
      }
    ];
    setLearningMaterials(mockMaterials);
  };

  const getLevelProgress = () => {
    if (!progress) return 0;
    const currentLevelExp = (progress.current_level - 1) * 100;
    const nextLevelExp = progress.current_level * 100;
    const currentProgress = progress.total_experience_points - currentLevelExp;
    return (currentProgress / 100) * 100;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return '🎥';
      case 'document':
        return '📄';
      case 'exercise':
        return '🏋️';
      default:
        return '📚';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-500';
      case 'intermediate':
        return 'bg-yellow-500';
      case 'advanced':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Learning Progress 📊
        </h1>
        <p className="text-gray-600">Check your learning status and get additional study materials!</p>
      </div>

      {/* Gamification Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Level</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 mb-2">
              Level {progress?.current_level || 1}
            </div>
            <Progress value={getLevelProgress()} className="mb-2" />
            <p className="text-xs text-gray-600">
              {(100 - getLevelProgress()).toFixed(0)}% to next level
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Experience</CardTitle>
            <Trophy className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {progress?.total_experience_points || 0} XP
            </div>
            <p className="text-xs text-gray-600">
              Gain XP by completing assignments!
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Assignments</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {progress?.total_assignments_completed || 0}
            </div>
            <p className="text-xs text-gray-600">
              Keep up the good work!
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    achievement.achieved
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="text-2xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-medium">{achievement.title}</h4>
                    <p className="text-sm text-gray-600">{achievement.description}</p>
                    {achievement.achieved && achievement.achievedAt && (
                      <p className="text-xs text-green-600 mt-1">
                        {new Date(achievement.achievedAt).toLocaleDateString()} achieved
                      </p>
                    )}
                  </div>
                  {achievement.achieved && (
                    <Badge className="bg-yellow-500">Achieved</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recommended Study Materials */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Recommended Study Materials
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {learningMaterials.map((material) => (
                <div
                  key={material.id}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div className="text-xl">{getTypeIcon(material.type)}</div>
                  <div className="flex-1">
                    <h4 className="font-medium">{material.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{material.subject}</Badge>
                      <Badge className={getDifficultyColor(material.difficulty)}>
                        {material.difficulty}
                      </Badge>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button className="w-full mt-4" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              View More Materials
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LearningProgress;