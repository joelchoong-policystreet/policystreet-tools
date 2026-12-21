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
      audit_logs: {
        Row: {
          change: string
          event_type: string
          id: string
          item_affected: string
          time: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          change: string
          event_type: string
          id?: string
          item_affected: string
          time?: string
          user_name: string
        }
        Update: {
          change?: string
          event_type?: string
          id?: string
          item_affected?: string
          time?: string
          user_name?: string
        }
        Relationships: []
      }
      consumer_data_daily: {
        Row: {
          created_at: string
          date: string
          leads_cnt: number
          new_customer_amount: number
          new_policy: number
          policy_cnt: number
          request_cnt: number | null
          returning_customer_amount: number
          returning_policy: number
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          leads_cnt?: number
          new_customer_amount?: number
          new_policy?: number
          policy_cnt?: number
          request_cnt?: number | null
          returning_customer_amount?: number
          returning_policy?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          leads_cnt?: number
          new_customer_amount?: number
          new_policy?: number
          policy_cnt?: number
          request_cnt?: number | null
          returning_customer_amount?: number
          returning_policy?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      exit_intent_clusters: {
        Row: {
          code: string
          description: string | null
          group_key: string
          is_priority: boolean
          name: string
          sort_order: number
          tagging_rule: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          group_key: string
          is_priority?: boolean
          name: string
          sort_order?: number
          tagging_rule: string
        }
        Update: {
          code?: string
          description?: string | null
          group_key?: string
          is_priority?: boolean
          name?: string
          sort_order?: number
          tagging_rule?: string
        }
        Relationships: []
      }
      exit_intent_investigations: {
        Row: {
          car_make_model: string | null
          car_year: number | null
          cheapest_premium: number | null
          confidence: string | null
          corrected_cluster_code: string | null
          cover_type: string | null
          ehailing_insurers: string[] | null
          insurers_declined: string[] | null
          insurers_shown: string[] | null
          investigated_at: string
          issue_key: string | null
          jira_draft: string | null
          quote_status: string
          root_cause: string | null
          root_cause_type: string | null
          segment: string | null
          slack_ts: string
          sum_insured: number | null
          triage: string
          verifier_verdict: string | null
          written_by: string
        }
        ComputedFields: never
        Insert: {
          car_make_model?: string | null
          car_year?: number | null
          cheapest_premium?: number | null
          confidence?: string | null
          corrected_cluster_code?: string | null
          cover_type?: string | null
          ehailing_insurers?: string[] | null
          insurers_declined?: string[] | null
          insurers_shown?: string[] | null
          investigated_at?: string
          issue_key?: string | null
          jira_draft?: string | null
          quote_status?: string
          root_cause?: string | null
          root_cause_type?: string | null
          segment?: string | null
          slack_ts: string
          sum_insured?: number | null
          triage: string
          verifier_verdict?: string | null
          written_by?: string
        }
        Update: {
          car_make_model?: string | null
          car_year?: number | null
          cheapest_premium?: number | null
          confidence?: string | null
          corrected_cluster_code?: string | null
          cover_type?: string | null
          ehailing_insurers?: string[] | null
          insurers_declined?: string[] | null
          insurers_shown?: string[] | null
          investigated_at?: string
          issue_key?: string | null
          jira_draft?: string | null
          quote_status?: string
          root_cause?: string | null
          root_cause_type?: string | null
          segment?: string | null
          slack_ts?: string
          sum_insured?: number | null
          triage?: string
          verifier_verdict?: string | null
          written_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "exit_intent_investigations_corrected_cluster_code_fkey"
            columns: ["corrected_cluster_code"]
            isOneToOne: false
            referencedRelation: "exit_intent_clusters"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "exit_intent_investigations_slack_ts_fkey"
            columns: ["slack_ts"]
            isOneToOne: true
            referencedRelation: "exit_intent_submissions"
            referencedColumns: ["slack_ts"]
          },
        ]
      }
      exit_intent_notes: {
        Row: {
          as_of: string
          is_final: boolean
          items: NonNullable<Json>
          period_month: string
          subtitle: string | null
          title: string
          updated_at: string
          written_by: string
        }
        ComputedFields: never
        Insert: {
          as_of?: string
          is_final?: boolean
          items?: NonNullable<Json>
          period_month: string
          subtitle?: string | null
          title: string
          updated_at?: string
          written_by?: string
        }
        Update: {
          as_of?: string
          is_final?: boolean
          items?: NonNullable<Json>
          period_month?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
          written_by?: string
        }
        Relationships: []
      }
      exit_intent_subclusters: {
        Row: {
          cluster_code: string
          description: string | null
          id: number
          name: string
          sort_order: number
          tagging_rule: string | null
        }
        ComputedFields: never
        Insert: {
          cluster_code: string
          description?: string | null
          id?: number
          name: string
          sort_order?: number
          tagging_rule?: string | null
        }
        Update: {
          cluster_code?: string
          description?: string | null
          id?: number
          name?: string
          sort_order?: number
          tagging_rule?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exit_intent_subclusters_cluster_code_fkey"
            columns: ["cluster_code"]
            isOneToOne: false
            referencedRelation: "exit_intent_clusters"
            referencedColumns: ["code"]
          },
        ]
      }
      exit_intent_submissions: {
        Row: {
          cluster_code: string
          created_at: string
          customer_category: string | null
          feedback: string
          feedback_gloss: string | null
          is_test: boolean
          quotation_id: string | null
          quotation_url: string | null
          slack_ts: string
          subcluster_id: number | null
          submitted_at: string
          tag_note: string | null
          tagged_at: string
          tagged_by: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cluster_code: string
          created_at?: string
          customer_category?: string | null
          feedback: string
          feedback_gloss?: string | null
          is_test?: boolean
          quotation_id?: string | null
          quotation_url?: string | null
          slack_ts: string
          subcluster_id?: number | null
          submitted_at: string
          tag_note?: string | null
          tagged_at?: string
          tagged_by?: string
          updated_at?: string
        }
        Update: {
          cluster_code?: string
          created_at?: string
          customer_category?: string | null
          feedback?: string
          feedback_gloss?: string | null
          is_test?: boolean
          quotation_id?: string | null
          quotation_url?: string | null
          slack_ts?: string
          subcluster_id?: number | null
          submitted_at?: string
          tag_note?: string | null
          tagged_at?: string
          tagged_by?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exit_intent_submissions_cluster_code_fkey"
            columns: ["cluster_code"]
            isOneToOne: false
            referencedRelation: "exit_intent_clusters"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "exit_intent_submissions_subcluster_id_fkey"
            columns: ["subcluster_id"]
            isOneToOne: false
            referencedRelation: "exit_intent_subclusters"
            referencedColumns: ["id"]
          },
        ]
      }
      exit_intent_sync_runs: {
        Row: {
          caught_up: boolean
          id: number
          note: string | null
          ran_at: string
          rows_inserted: number
          window_from: string | null
          window_to: string | null
        }
        ComputedFields: never
        Insert: {
          caught_up?: boolean
          id?: number
          note?: string | null
          ran_at?: string
          rows_inserted?: number
          window_from?: string | null
          window_to?: string | null
        }
        Update: {
          caught_up?: boolean
          id?: number
          note?: string | null
          ran_at?: string
          rows_inserted?: number
          window_from?: string | null
          window_to?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          must_change_password: boolean
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id: string
          must_change_password?: boolean
          name?: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          must_change_password?: boolean
          name?: string
          status?: string
        }
        Relationships: []
      }
      quotation_conversion_daily: {
        Row: {
          avg_insurers_converted: number
          avg_insurers_not_converted: number
          converted_requests: number
          created_at: string
          not_converted_requests: number
          request_date: string
          total_requests: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avg_insurers_converted?: number
          avg_insurers_not_converted?: number
          converted_requests?: number
          created_at?: string
          not_converted_requests?: number
          request_date: string
          total_requests?: number
          updated_at?: string
        }
        Update: {
          avg_insurers_converted?: number
          avg_insurers_not_converted?: number
          converted_requests?: number
          created_at?: string
          not_converted_requests?: number
          request_date?: string
          total_requests?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      utm_vehicle_count: {
        Row: {
          created_at: string
          request_date: string
          total_requests: number
          total_sales: number
          total_vehicle_no: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          request_date: string
          total_requests?: number
          total_sales?: number
          total_vehicle_no?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          request_date?: string
          total_requests?: number
          total_sales?: number
          total_vehicle_no?: number
          updated_at?: string
        }
        Relationships: []
      }
      vehicle_popup_funnel_daily: {
        Row: {
          day: string
          outcome: string
          path: string
          purchased: number
          refreshed_at: string
          vehicles: number
        }
        ComputedFields: never
        Insert: {
          day: string
          outcome: string
          path: string
          purchased?: number
          refreshed_at: string
          vehicles: number
        }
        Update: {
          day?: string
          outcome?: string
          path?: string
          purchased?: number
          refreshed_at?: string
          vehicles?: number
        }
        Relationships: []
      }
    }
    Views: {
      consumer_data_period_rollup: {
        Row: {
          leads_cnt: number | null
          new_customer_amount: number | null
          new_policy: number | null
          period_end_date: string | null
          period_start_date: string | null
          period_type: string | null
          period_value: string | null
          policy_cnt: number | null
          returning_customer_amount: number | null
          returning_policy: number | null
          total_amount: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      norm_text: { Args: { v: string }; Returns: string }
      norm_vehicle: { Args: { v: string }; Returns: string }
      projects_match_imotorbike: {
        Args: { a: string; b: string }
        Returns: boolean
      }
      replace_vehicle_popup_funnel: {
        Args: { p_refreshed_at: string; p_rows: Json }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
