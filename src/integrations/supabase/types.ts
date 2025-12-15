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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      AdminProfile: {
        Row: {
          adminpassword: string | null
          created_at: string
          DateOfBirth: string | null
          email: string | null
          "First Name": string | null
          Gender: boolean | null
          id: number
          "Last Name": string | null
          role: string | null
        }
        Insert: {
          adminpassword?: string | null
          created_at?: string
          DateOfBirth?: string | null
          email?: string | null
          "First Name"?: string | null
          Gender?: boolean | null
          id?: number
          "Last Name"?: string | null
          role?: string | null
        }
        Update: {
          adminpassword?: string | null
          created_at?: string
          DateOfBirth?: string | null
          email?: string | null
          "First Name"?: string | null
          Gender?: boolean | null
          id?: number
          "Last Name"?: string | null
          role?: string | null
        }
        Relationships: []
      }
      auditLog: {
        Row: {
          action: string | null
          admin_id: number | null
          ip_address: string | null
          log_id: number
          timestamp: string
        }
        Insert: {
          action?: string | null
          admin_id?: number | null
          ip_address?: string | null
          log_id?: number
          timestamp?: string
        }
        Update: {
          action?: string | null
          admin_id?: number | null
          ip_address?: string | null
          log_id?: number
          timestamp?: string
        }
        Relationships: []
      }
      AwarenessContent: {
        Row: {
          created_at: string
          id: number
        }
        Insert: {
          created_at?: string
          id?: number
        }
        Update: {
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      crimeCategories: {
        Row: {
          category_id: number
          category_name: string | null
          description: string | null
        }
        Insert: {
          category_id?: number
          category_name?: string | null
          description?: string | null
        }
        Update: {
          category_id?: number
          category_name?: string | null
          description?: string | null
        }
        Relationships: []
      }
      feedback: {
        Row: {
          created_at: string
          feedback_id: number
          message: string | null
          rating: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          feedback_id?: number
          message?: string | null
          rating?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          feedback_id?: number
          message?: string | null
          rating?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      incidentProfile: {
        Row: {
          anonymous: boolean | null
          Assigned_to: string | null
          category: string | null
          created_at: string
          description: string | null
          evidence_url: string | null
          id: number
          location: string | null
          priority_level: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          anonymous?: boolean | null
          Assigned_to?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          evidence_url?: string | null
          id?: number
          location?: string | null
          priority_level?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          anonymous?: boolean | null
          Assigned_to?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          evidence_url?: string | null
          id?: number
          location?: string | null
          priority_level?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      notification: {
        Row: {
          message: string | null
          notification_id: number
          sent_at: string
          target_user: string | null
          title: string | null
          type: string | null
        }
        Insert: {
          message?: string | null
          notification_id?: number
          sent_at?: string
          target_user?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          message?: string | null
          notification_id?: number
          sent_at?: string
          target_user?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      userProfile: {
        Row: {
          created_at: string
          Date_Of_Birth: string | null
          "email address": string | null
          "First Name": string | null
          Gender: boolean | null
          id: number
          "Last Name": string | null
          UserID: string | null
        }
        Insert: {
          created_at?: string
          Date_Of_Birth?: string | null
          "email address"?: string | null
          "First Name"?: string | null
          Gender?: boolean | null
          id?: number
          "Last Name"?: string | null
          UserID?: string | null
        }
        Update: {
          created_at?: string
          Date_Of_Birth?: string | null
          "email address"?: string | null
          "First Name"?: string | null
          Gender?: boolean | null
          id?: number
          "Last Name"?: string | null
          UserID?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
