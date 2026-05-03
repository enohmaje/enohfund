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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      builder_applications: {
        Row: {
          avatar_url: string | null
          country: string
          created_at: string
          email: string
          funding_path: string | null
          id: string
          linkedin_twitter: string | null
          monthly_income: string | null
          name: string
          proof_of_work: string | null
          score: number | null
          sector: string | null
          status: string
          what_building: string
          what_would_build: string
          why_funding: string
        }
        Insert: {
          avatar_url?: string | null
          country: string
          created_at?: string
          email: string
          funding_path?: string | null
          id?: string
          linkedin_twitter?: string | null
          monthly_income?: string | null
          name: string
          proof_of_work?: string | null
          score?: number | null
          sector?: string | null
          status?: string
          what_building: string
          what_would_build: string
          why_funding: string
        }
        Update: {
          avatar_url?: string | null
          country?: string
          created_at?: string
          email?: string
          funding_path?: string | null
          id?: string
          linkedin_twitter?: string | null
          monthly_income?: string | null
          name?: string
          proof_of_work?: string | null
          score?: number | null
          sector?: string | null
          status?: string
          what_building?: string
          what_would_build?: string
          why_funding?: string
        }
        Relationships: []
      }
      builder_update_revisions: {
        Row: {
          content: string
          created_at: string
          id: string
          image_url: string | null
          title: string
          update_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          title: string
          update_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          title?: string
          update_id?: string
          user_id?: string
        }
        Relationships: []
      }
      builder_updates: {
        Row: {
          builder_application_id: string
          content: string
          created_at: string
          id: string
          image_url: string | null
          title: string
          user_id: string
        }
        Insert: {
          builder_application_id: string
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          title: string
          user_id: string
        }
        Update: {
          builder_application_id?: string
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "builder_updates_builder_application_id_fkey"
            columns: ["builder_application_id"]
            isOneToOne: false
            referencedRelation: "builder_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      email_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      funder_applications: {
        Row: {
          amount_interested: number
          created_at: string
          email: string
          how_heard: string | null
          id: string
          linkedin: string | null
          name: string
          open_to_call: boolean
          status: string
          why_interested: string
        }
        Insert: {
          amount_interested?: number
          created_at?: string
          email: string
          how_heard?: string | null
          id?: string
          linkedin?: string | null
          name: string
          open_to_call?: boolean
          status?: string
          why_interested: string
        }
        Update: {
          amount_interested?: number
          created_at?: string
          email?: string
          how_heard?: string | null
          id?: string
          linkedin?: string | null
          name?: string
          open_to_call?: boolean
          status?: string
          why_interested?: string
        }
        Relationships: []
      }
      funder_preferences: {
        Row: {
          countries: string[] | null
          created_at: string
          funding_paths: string[] | null
          id: string
          min_score: number | null
          sectors: string[] | null
          user_id: string
        }
        Insert: {
          countries?: string[] | null
          created_at?: string
          funding_paths?: string[] | null
          id?: string
          min_score?: number | null
          sectors?: string[] | null
          user_id: string
        }
        Update: {
          countries?: string[] | null
          created_at?: string
          funding_paths?: string[] | null
          id?: string
          min_score?: number | null
          sectors?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      funding_commitments: {
        Row: {
          amount: number
          builder_application_id: string
          created_at: string
          currency: string
          funder_user_id: string
          funding_path: string
          id: string
          platform_fee: number
          status: string
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
        }
        Insert: {
          amount?: number
          builder_application_id: string
          created_at?: string
          currency?: string
          funder_user_id: string
          funding_path: string
          id?: string
          platform_fee?: number
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
        }
        Update: {
          amount?: number
          builder_application_id?: string
          created_at?: string
          currency?: string
          funder_user_id?: string
          funding_path?: string
          id?: string
          platform_fee?: number
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funding_commitments_builder_application_id_fkey"
            columns: ["builder_application_id"]
            isOneToOne: false
            referencedRelation: "builder_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      grants: {
        Row: {
          amount_max: number | null
          amount_min: number | null
          countries: string[] | null
          created_at: string
          currency: string
          deadline: string | null
          description: string
          eligibility: string | null
          id: string
          is_rolling: boolean
          link: string | null
          name: string
          organization: string
          sectors: string[] | null
          type: string
        }
        Insert: {
          amount_max?: number | null
          amount_min?: number | null
          countries?: string[] | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description: string
          eligibility?: string | null
          id?: string
          is_rolling?: boolean
          link?: string | null
          name: string
          organization: string
          sectors?: string[] | null
          type?: string
        }
        Update: {
          amount_max?: number | null
          amount_min?: number | null
          countries?: string[] | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description?: string
          eligibility?: string | null
          id?: string
          is_rolling?: boolean
          link?: string | null
          name?: string
          organization?: string
          sectors?: string[] | null
          type?: string
        }
        Relationships: []
      }
      milestones: {
        Row: {
          created_at: string
          id: string
          status: string
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          user_email: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          user_email: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          user_email?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          paystack_reference: string
          status: string
          supporter_id: string | null
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          paystack_reference: string
          status?: string
          supporter_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          paystack_reference?: string
          status?: string
          supporter_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_supporter_id_fkey"
            columns: ["supporter_id"]
            isOneToOne: false
            referencedRelation: "supporters"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          created_at: string
          email: string
          id: string
          interested_in_funding: string
          message: string
          name: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          interested_in_funding?: string
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          interested_in_funding?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      supporters: {
        Row: {
          amount: number
          created_at: string
          email: string
          id: string
          name: string
        }
        Insert: {
          amount?: number
          created_at?: string
          email: string
          id?: string
          name: string
        }
        Update: {
          amount?: number
          created_at?: string
          email?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      updates: {
        Row: {
          content: string
          created_at: string
          id: string
          title: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          title: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          title?: string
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
