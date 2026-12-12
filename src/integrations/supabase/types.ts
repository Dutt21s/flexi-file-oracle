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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      workspace_document_chunks: {
        Row: {
          chunk_index: number
          content: string
          embedding: string
          filename: string
          id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          content: string
          embedding: string
          filename: string
          id?: string
          workspace_id: string
        }
        Update: {
          chunk_index?: number
          content?: string
          embedding?: string
          filename?: string
          id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_document_chunks_workspace_id_filename_fkey"
            columns: ["workspace_id", "filename"]
            isOneToOne: false
            referencedRelation: "workspace_documents"
            referencedColumns: ["workspace_id", "filename"]
          },
        ]
      }
      workspace_documents: {
        Row: {
          content: string
          file_path: string
          filename: string
          rag_chunks: number
          uploaded_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          file_path: string
          filename: string
          rag_chunks?: number
          uploaded_at?: string
          workspace_id: string
        }
        Update: {
          content?: string
          file_path?: string
          filename?: string
          rag_chunks?: number
          uploaded_at?: string
          workspace_id?: string
        }
        Relationships: []
      }
      workspace_graphs: {
        Row: {
          built_at: string
          filename: string
          graph: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          built_at?: string
          filename: string
          graph: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          built_at?: string
          filename?: string
          graph?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: []
      }
      workspace_members: {
        Row: {
          linked_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          linked_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          linked_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: []
      }
      workspace_tasks: {
        Row: {
          created_at: string
          instructions: string
          name: string
          schema_def: NonNullable<Json>
          summary: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          instructions: string
          name: string
          schema_def?: NonNullable<Json>
          summary?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          instructions?: string
          name?: string
          schema_def?: NonNullable<Json>
          summary?: string
          workspace_id?: string
        }
        Relationships: []
      }
      workspace_threads: {
        Row: {
          created_at: string
          messages: NonNullable<Json>
          pending: Json | null
          thread_id: string
          title: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          messages?: NonNullable<Json>
          pending?: Json | null
          thread_id: string
          title?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          messages?: NonNullable<Json>
          pending?: Json | null
          thread_id?: string
          title?: string
          workspace_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      match_workspace_documents: {
        Args: { p_embedding: string; p_workspace: string }
        Returns: {
          content: string
          filename: string
          similarity: number
        }[]
      }
      search_workspace_chats: {
        Args: { p_offset?: number; p_query: string; p_workspace: string }
        Returns: {
          match_type: string
          snippet: string
          thread_id: string
          title: string
        }[]
      }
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
    Enums: {},
  },
} as const
