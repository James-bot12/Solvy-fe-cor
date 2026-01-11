export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action_detail: string | null
          action_target: string | null
          action_type: string | null
          admin_id: string
          id: string
          last_login_at: string | null
          login_count: number | null
        }
        Insert: {
          action_detail?: string | null
          action_target?: string | null
          action_type?: string | null
          admin_id: string
          id?: string
          last_login_at?: string | null
          login_count?: number | null
        }
        Update: {
          action_detail?: string | null
          action_target?: string | null
          action_type?: string | null
          admin_id?: string
          id?: string
          last_login_at?: string | null
          login_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_keywords: {
        Row: {
          assignment_id: string
          category: string | null
          created_at: string
          id: string
          keyword: string
        }
        Insert: {
          assignment_id: string
          category?: string | null
          created_at?: string
          id?: string
          keyword: string
        }
        Update: {
          assignment_id?: string
          category?: string | null
          created_at?: string
          id?: string
          keyword?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_keywords_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_logs: {
        Row: {
          assignment_created_count: number | null
          id: string
          last_created_at: string | null
          user_id: string
        }
        Insert: {
          assignment_created_count?: number | null
          id?: string
          last_created_at?: string | null
          user_id: string
        }
        Update: {
          assignment_created_count?: number | null
          id?: string
          last_created_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_questions: {
        Row: {
          assignment_id: string | null
          context_text: string | null
          created_at: string
          id: string
          max_score: number | null
          question_image_url: string | null
          question_number: number
          question_text: string
          updated_at: string
        }
        Insert: {
          assignment_id?: string | null
          context_text?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          question_image_url?: string | null
          question_number: number
          question_text: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string | null
          context_text?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          question_image_url?: string | null
          question_number?: number
          question_text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_questions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_submissions: {
        Row: {
          content: string
          feedback: string | null
          graded_at: string | null
          graded_by: string | null
          id: string
          score: number | null
          student_assignment_id: string | null
          submitted_at: string
        }
        Insert: {
          content: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          student_assignment_id?: string | null
          submitted_at?: string
        }
        Update: {
          content?: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          student_assignment_id?: string | null
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_student_assignment_id_fkey"
            columns: ["student_assignment_id"]
            isOneToOne: false
            referencedRelation: "student_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string
          description: string | null
          file_uploaded_at: string | null
          grade_level: number | null
          id: string
          original_file_name: string | null
          original_file_path: string | null
          subject: string | null
          title: string
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          file_uploaded_at?: string | null
          grade_level?: number | null
          id?: string
          original_file_name?: string | null
          original_file_path?: string | null
          subject?: string | null
          title: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          file_uploaded_at?: string | null
          grade_level?: number | null
          id?: string
          original_file_name?: string | null
          original_file_path?: string | null
          subject?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      class_students: {
        Row: {
          class_id: string | null
          id: string
          joined_at: string
          student_id: string | null
        }
        Insert: {
          class_id?: string | null
          id?: string
          joined_at?: string
          student_id?: string | null
        }
        Update: {
          class_id?: string | null
          id?: string
          joined_at?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          grade: number | null
          id: string
          name: string
          school_name: string | null
          teacher_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          grade?: number | null
          id?: string
          name: string
          school_name?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          grade?: number | null
          id?: string
          name?: string
          school_name?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      content_library: {
        Row: {
          content_data: Json
          content_type: string
          created_at: string
          created_by: string | null
          description: string | null
          difficulty_level: string | null
          download_count: number | null
          grade_level: number | null
          id: string
          is_public: boolean | null
          rating: number | null
          subject: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          content_data: Json
          content_type: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          difficulty_level?: string | null
          download_count?: number | null
          grade_level?: number | null
          id?: string
          is_public?: boolean | null
          rating?: number | null
          subject?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          content_data?: Json
          content_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          difficulty_level?: string | null
          download_count?: number | null
          grade_level?: number | null
          id?: string
          is_public?: boolean | null
          rating?: number | null
          subject?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_otp_codes: {
        Row: {
          code: string
          created_at: string | null
          email: string
          expires_at: string
          id: string
          used: boolean | null
        }
        Insert: {
          code: string
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          used?: boolean | null
        }
        Update: {
          code?: string
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          used?: boolean | null
        }
        Relationships: []
      }
      feedback_logs: {
        Row: {
          id: string
          last_generated_at: string | null
          regenerate_count: number | null
          submission_id: string
        }
        Insert: {
          id?: string
          last_generated_at?: string | null
          regenerate_count?: number | null
          submission_id: string
        }
        Update: {
          id?: string
          last_generated_at?: string | null
          regenerate_count?: number | null
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_logs_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      file_downloads: {
        Row: {
          assignment_id: string | null
          downloaded_at: string | null
          file_path: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          assignment_id?: string | null
          downloaded_at?: string | null
          file_path: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          assignment_id?: string | null
          downloaded_at?: string | null
          file_path?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "file_downloads_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          grade_analysis: Json | null
          id: string
          subject_analysis: Json | null
          user_id: string
        }
        Insert: {
          created_at?: string
          grade_analysis?: Json | null
          id?: string
          subject_analysis?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          grade_analysis?: Json | null
          id?: string
          subject_analysis?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      scores: {
        Row: {
          created_at: string
          id: string
          rubric_feedback: string | null
          score: number
          submission_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          rubric_feedback?: string | null
          score: number
          submission_id: string
        }
        Update: {
          created_at?: string
          id?: string
          rubric_feedback?: string | null
          score?: number
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scores_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_answers: {
        Row: {
          answer_text: string
          assignment_id: string
          created_at: string
          id: string
          question_id: string | null
          question_number: number
          question_text: string | null
          student_code: string
          student_name: string | null
        }
        Insert: {
          answer_text: string
          assignment_id: string
          created_at?: string
          id?: string
          question_id?: string | null
          question_number: number
          question_text?: string | null
          student_code: string
          student_name?: string | null
        }
        Update: {
          answer_text?: string
          assignment_id?: string
          created_at?: string
          id?: string
          question_id?: string | null
          question_number?: number
          question_text?: string | null
          student_code?: string
          student_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_answers_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "assignment_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_assignments: {
        Row: {
          assigned_at: string
          assignment_id: string | null
          due_date: string | null
          id: string
          status: string | null
          student_id: string | null
        }
        Insert: {
          assigned_at?: string
          assignment_id?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          student_id?: string | null
        }
        Update: {
          assigned_at?: string
          assignment_id?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_assignments_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      student_progress: {
        Row: {
          created_at: string
          current_level: number | null
          id: string
          last_activity_at: string | null
          monthly_study_hours: number | null
          student_id: string | null
          total_assignments_completed: number | null
          total_experience_points: number | null
          updated_at: string
          weekly_study_hours: number | null
        }
        Insert: {
          created_at?: string
          current_level?: number | null
          id?: string
          last_activity_at?: string | null
          monthly_study_hours?: number | null
          student_id?: string | null
          total_assignments_completed?: number | null
          total_experience_points?: number | null
          updated_at?: string
          weekly_study_hours?: number | null
        }
        Update: {
          created_at?: string
          current_level?: number | null
          id?: string
          last_activity_at?: string | null
          monthly_study_hours?: number | null
          student_id?: string | null
          total_assignments_completed?: number | null
          total_experience_points?: number | null
          updated_at?: string
          weekly_study_hours?: number | null
        }
        Relationships: []
      }
      students: {
        Row: {
          class_id: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          student_code: string
          updated_at: string
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          student_code: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          student_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          answer_text: string
          assignment_id: string
          grading_time_seconds: number | null
          id: string
          keyword_edited: boolean | null
          submitted_at: string
          user_id: string
        }
        Insert: {
          answer_text: string
          assignment_id: string
          grading_time_seconds?: number | null
          id?: string
          keyword_edited?: boolean | null
          submitted_at?: string
          user_id: string
        }
        Update: {
          answer_text?: string
          assignment_id?: string
          grading_time_seconds?: number | null
          id?: string
          keyword_edited?: boolean | null
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          max_assignments: number | null
          max_storage_gb: number | null
          max_students: number | null
          name: string
          price_monthly: number | null
          price_yearly: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_assignments?: number | null
          max_storage_gb?: number | null
          max_students?: number | null
          name: string
          price_monthly?: number | null
          price_yearly?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_assignments?: number | null
          max_storage_gb?: number | null
          max_students?: number | null
          name?: string
          price_monthly?: number | null
          price_yearly?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_email: string | null
          created_at: string
          end_date: string | null
          id: string
          payment_method: Json | null
          plan_id: string
          school_id: string
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          billing_email?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          plan_id: string
          school_id: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Update: {
          billing_email?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          plan_id?: string
          school_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string | null
          created_at: string
          description: string
          id: string
          priority: string
          resolution_notes: string | null
          resolved_at: string | null
          status: string
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          description: string
          id?: string
          priority?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          description?: string
          id?: string
          priority?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      system_monitoring: {
        Row: {
          additional_data: Json | null
          id: string
          metric_type: string
          metric_unit: string | null
          metric_value: number | null
          recorded_at: string
          server_name: string | null
        }
        Insert: {
          additional_data?: Json | null
          id?: string
          metric_type: string
          metric_unit?: string | null
          metric_value?: number | null
          recorded_at?: string
          server_name?: string | null
        }
        Update: {
          additional_data?: Json | null
          id?: string
          metric_type?: string
          metric_unit?: string | null
          metric_value?: number | null
          recorded_at?: string
          server_name?: string | null
        }
        Relationships: []
      }
      usage_analytics: {
        Row: {
          action_type: string
          created_at: string
          id: string
          ip_address: string | null
          metadata: Json | null
          resource_id: string | null
          resource_type: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          age: number | null
          created_at: string
          email: string
          grade: number | null
          id: string
          name: string
          role: string
          school: string | null
          subject: string | null
          user_role: Database["public"]["Enums"]["user_role"] | null
        }
        Insert: {
          age?: number | null
          created_at?: string
          email: string
          grade?: number | null
          id?: string
          name: string
          role?: string
          school?: string | null
          subject?: string | null
          user_role?: Database["public"]["Enums"]["user_role"] | null
        }
        Update: {
          age?: number | null
          created_at?: string
          email?: string
          grade?: number | null
          id?: string
          name?: string
          role?: string
          school?: string | null
          subject?: string | null
          user_role?: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_level_from_experience: {
        Args: { exp_points: number }
        Returns: number
      }
      is_admin: { Args: never; Returns: boolean }
      is_teacher: { Args: never; Returns: boolean }
      log_file_download: {
        Args: {
          p_assignment_id: string
          p_file_path: string
          p_ip_address?: string
          p_user_agent?: string
        }
        Returns: string
      }
    }
    Enums: {
      user_role: "admin" | "teacher" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: ["admin", "teacher", "student"],
    },
  },
} as const
