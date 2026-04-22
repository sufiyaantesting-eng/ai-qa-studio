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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      acceptance_criteria: {
        Row: {
          created_at: string
          criterion: string
          id: string
          project_id: string
          requirement_id: string
          source_clarification_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          criterion: string
          id?: string
          project_id: string
          requirement_id: string
          source_clarification_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          criterion?: string
          id?: string
          project_id?: string
          requirement_id?: string
          source_clarification_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "acceptance_criteria_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acceptance_criteria_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acceptance_criteria_source_clarification_id_fkey"
            columns: ["source_clarification_id"]
            isOneToOne: false
            referencedRelation: "clarifications"
            referencedColumns: ["id"]
          },
        ]
      }
      assumptions: {
        Row: {
          assumption: string
          created_at: string
          id: string
          project_id: string
          source_clarification_id: string | null
          validated: boolean
        }
        Insert: {
          assumption: string
          created_at?: string
          id?: string
          project_id: string
          source_clarification_id?: string | null
          validated?: boolean
        }
        Update: {
          assumption?: string
          created_at?: string
          id?: string
          project_id?: string
          source_clarification_id?: string | null
          validated?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "assumptions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assumptions_source_clarification_id_fkey"
            columns: ["source_clarification_id"]
            isOneToOne: false
            referencedRelation: "clarifications"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_user_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          project_id: string
        }
        Insert: {
          action: string
          actor_user_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          project_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      change_impact_events: {
        Row: {
          affected_requirements: string[] | null
          affected_test_cases: string[] | null
          change_type: string
          created_at: string
          id: string
          project_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_file_id: string | null
          status: string
        }
        Insert: {
          affected_requirements?: string[] | null
          affected_test_cases?: string[] | null
          change_type: string
          created_at?: string
          id?: string
          project_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_file_id?: string | null
          status?: string
        }
        Update: {
          affected_requirements?: string[] | null
          affected_test_cases?: string[] | null
          change_type?: string
          created_at?: string
          id?: string
          project_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_file_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "change_impact_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_impact_events_source_file_id_fkey"
            columns: ["source_file_id"]
            isOneToOne: false
            referencedRelation: "source_files"
            referencedColumns: ["id"]
          },
        ]
      }
      clarifications: {
        Row: {
          answer: string | null
          assignee_user_id: string | null
          closed_at: string | null
          created_at: string
          id: string
          is_optional: boolean | null
          module_tag: string | null
          project_id: string
          question: string
          status: Database["public"]["Enums"]["clarification_status"]
          updated_at: string
        }
        Insert: {
          answer?: string | null
          assignee_user_id?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          is_optional?: boolean | null
          module_tag?: string | null
          project_id: string
          question: string
          status?: Database["public"]["Enums"]["clarification_status"]
          updated_at?: string
        }
        Update: {
          answer?: string | null
          assignee_user_id?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          is_optional?: boolean | null
          module_tag?: string | null
          project_id?: string
          question?: string
          status?: Database["public"]["Enums"]["clarification_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clarifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      jira_intake: {
        Row: {
          created_at: string
          created_by: string
          id: string
          project_id: string
          ticket_ids: string[]
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          project_id: string
          ticket_ids?: string[]
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          project_id?: string
          ticket_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "jira_intake_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          created_at: string
          id: string
          org_id: string
          role: Database["public"]["Enums"]["project_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          role?: Database["public"]["Enums"]["project_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          role?: Database["public"]["Enums"]["project_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      orgs: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      out_of_scope: {
        Row: {
          approved_by: string | null
          created_at: string
          id: string
          item: string
          project_id: string
          reason: string | null
          source_clarification_id: string | null
          source_requirement_id: string | null
        }
        Insert: {
          approved_by?: string | null
          created_at?: string
          id?: string
          item: string
          project_id: string
          reason?: string | null
          source_clarification_id?: string | null
          source_requirement_id?: string | null
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          id?: string
          item?: string
          project_id?: string
          reason?: string | null
          source_clarification_id?: string | null
          source_requirement_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "out_of_scope_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "out_of_scope_source_clarification_id_fkey"
            columns: ["source_clarification_id"]
            isOneToOne: false
            referencedRelation: "clarifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "out_of_scope_source_requirement_id_fkey"
            columns: ["source_requirement_id"]
            isOneToOne: false
            referencedRelation: "requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
          username: string | null
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      project_members: {
        Row: {
          created_at: string
          id: string
          member_id: string | null
          project_id: string
          role: Database["public"]["Enums"]["project_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          member_id?: string | null
          project_id: string
          role?: Database["public"]["Enums"]["project_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string | null
          project_id?: string
          role?: Database["public"]["Enums"]["project_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_metrics: {
        Row: {
          id: string
          metadata: Json | null
          metric_type: string
          metric_value: number | null
          project_id: string
          recorded_at: string
        }
        Insert: {
          id?: string
          metadata?: Json | null
          metric_type: string
          metric_value?: number | null
          project_id: string
          recorded_at?: string
        }
        Update: {
          id?: string
          metadata?: Json | null
          metric_type?: string
          metric_value?: number | null
          project_id?: string
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_metrics_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          domain_template: Database["public"]["Enums"]["domain_template"]
          enabled_modules: Json | null
          id: string
          name: string
          needs_reapproval: boolean | null
          org_id: string
          test_stack: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          domain_template?: Database["public"]["Enums"]["domain_template"]
          enabled_modules?: Json | null
          id?: string
          name: string
          needs_reapproval?: boolean | null
          org_id: string
          test_stack?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          domain_template?: Database["public"]["Enums"]["domain_template"]
          enabled_modules?: Json | null
          id?: string
          name?: string
          needs_reapproval?: boolean | null
          org_id?: string
          test_stack?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      req_case_links: {
        Row: {
          id: string
          requirement_id: string
          test_case_id: string
        }
        Insert: {
          id?: string
          requirement_id: string
          test_case_id: string
        }
        Update: {
          id?: string
          requirement_id?: string
          test_case_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "req_case_links_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "req_case_links_test_case_id_fkey"
            columns: ["test_case_id"]
            isOneToOne: false
            referencedRelation: "test_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      requirements: {
        Row: {
          clarification_source_id: string | null
          created_at: string
          description: string | null
          id: string
          priority: Database["public"]["Enums"]["priority_level"]
          project_id: string
          req_type: Database["public"]["Enums"]["requirement_type"]
          risk_indicators: string[] | null
          selected_for_generation: boolean | null
          source_ref: string | null
          status: Database["public"]["Enums"]["artifact_status"]
          tags: string[] | null
          testability_score: number | null
          title: string
          updated_at: string
        }
        Insert: {
          clarification_source_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id: string
          req_type?: Database["public"]["Enums"]["requirement_type"]
          risk_indicators?: string[] | null
          selected_for_generation?: boolean | null
          source_ref?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          tags?: string[] | null
          testability_score?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          clarification_source_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id?: string
          req_type?: Database["public"]["Enums"]["requirement_type"]
          risk_indicators?: string[] | null
          selected_for_generation?: boolean | null
          source_ref?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          tags?: string[] | null
          testability_score?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requirements_clarification_source_id_fkey"
            columns: ["clarification_source_id"]
            isOneToOne: false
            referencedRelation: "clarifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requirements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      source_files: {
        Row: {
          analysis_status: string | null
          file_type: string | null
          filename: string
          id: string
          indexed_at: string | null
          parsed_content: Json | null
          project_id: string
          source_type: string | null
          storage_path: string
          uploaded_at: string
          uploaded_by: string
          version: number
        }
        Insert: {
          analysis_status?: string | null
          file_type?: string | null
          filename: string
          id?: string
          indexed_at?: string | null
          parsed_content?: Json | null
          project_id: string
          source_type?: string | null
          storage_path: string
          uploaded_at?: string
          uploaded_by: string
          version?: number
        }
        Update: {
          analysis_status?: string | null
          file_type?: string | null
          filename?: string
          id?: string
          indexed_at?: string | null
          parsed_content?: Json | null
          project_id?: string
          source_type?: string | null
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "source_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      strategy_docs: {
        Row: {
          ci_gating_rules_md: string | null
          content_md: string | null
          created_at: string
          defect_management_md: string | null
          high_risk_modules: string[] | null
          id: string
          project_id: string
          reporting_cadence_md: string | null
          status: Database["public"]["Enums"]["artifact_status"]
          template_type: string | null
          updated_at: string
        }
        Insert: {
          ci_gating_rules_md?: string | null
          content_md?: string | null
          created_at?: string
          defect_management_md?: string | null
          high_risk_modules?: string[] | null
          id?: string
          project_id: string
          reporting_cadence_md?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          template_type?: string | null
          updated_at?: string
        }
        Update: {
          ci_gating_rules_md?: string | null
          content_md?: string | null
          created_at?: string
          defect_management_md?: string | null
          high_risk_modules?: string[] | null
          id?: string
          project_id?: string
          reporting_cadence_md?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          template_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "strategy_docs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      test_cases: {
        Row: {
          approval_status: string | null
          archived: boolean | null
          bdd_gherkin: string | null
          case_type: Database["public"]["Enums"]["case_type"]
          created_at: string
          expected_result: string | null
          id: string
          labels: string[] | null
          modified_at: string | null
          preconditions: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          project_id: string
          provenance: string | null
          regenerated_at: string | null
          scenario_group_id: string | null
          steps_md: string | null
          suite: string | null
          title: string
          updated_at: string
        }
        Insert: {
          approval_status?: string | null
          archived?: boolean | null
          bdd_gherkin?: string | null
          case_type?: Database["public"]["Enums"]["case_type"]
          created_at?: string
          expected_result?: string | null
          id?: string
          labels?: string[] | null
          modified_at?: string | null
          preconditions?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id: string
          provenance?: string | null
          regenerated_at?: string | null
          scenario_group_id?: string | null
          steps_md?: string | null
          suite?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          approval_status?: string | null
          archived?: boolean | null
          bdd_gherkin?: string | null
          case_type?: Database["public"]["Enums"]["case_type"]
          created_at?: string
          expected_result?: string | null
          id?: string
          labels?: string[] | null
          modified_at?: string | null
          preconditions?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          project_id?: string
          provenance?: string | null
          regenerated_at?: string | null
          scenario_group_id?: string | null
          steps_md?: string | null
          suite?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_cases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      test_scenarios: {
        Row: {
          bdd_gherkin: string | null
          capability: string | null
          created_at: string
          description: string | null
          id: string
          priority: string
          project_id: string
          title: string
          updated_at: string
        }
        Insert: {
          bdd_gherkin?: string | null
          capability?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          project_id: string
          title: string
          updated_at?: string
        }
        Update: {
          bdd_gherkin?: string | null
          capability?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          project_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_scenarios_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_org_role: {
        Args: { _org_id: string; _user_id: string }
        Returns: Database["public"]["Enums"]["project_role"]
      }
      get_project_role: {
        Args: { _project_id: string; _user_id: string }
        Returns: Database["public"]["Enums"]["project_role"]
      }
      get_user_id_by_username: { Args: { _username: string }; Returns: string }
      is_org_member: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_project_member: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      search_users_by_name: {
        Args: { _search_term: string }
        Returns: {
          display_name: string
          user_id: string
          username: string
        }[]
      }
    }
    Enums: {
      artifact_status: "draft" | "approved"
      case_type: "manual" | "automation_ready"
      clarification_status: "open" | "answered" | "pending_input" | "closed"
      domain_template: "web" | "api" | "mobile"
      priority_level: "p0" | "p1" | "p2"
      project_role:
        | "org_owner"
        | "project_admin"
        | "qa_lead"
        | "qa_engineer"
        | "product_ba"
        | "viewer"
      requirement_type: "functional" | "non_functional"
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
      artifact_status: ["draft", "approved"],
      case_type: ["manual", "automation_ready"],
      clarification_status: ["open", "answered", "pending_input", "closed"],
      domain_template: ["web", "api", "mobile"],
      priority_level: ["p0", "p1", "p2"],
      project_role: [
        "org_owner",
        "project_admin",
        "qa_lead",
        "qa_engineer",
        "product_ba",
        "viewer",
      ],
      requirement_type: ["functional", "non_functional"],
    },
  },
} as const
