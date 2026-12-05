export type Json =
  | string
  | number
  | boolean
  | null

  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          is_pro: boolean;
          credits: number;
          monthly_credit_allowance: number;
          subscription_status: string;
          subscription_provider: string | null;
          customer_id: string | null;
          subscription_id: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          is_pro?: boolean;
          credits?: number;
          monthly_credit_allowance?: number;
          subscription_status?: string;
          subscription_provider?: string | null;
          customer_id?: string | null;
          subscription_id?: string | null;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          is_pro?: boolean;
          credits?: number;
          monthly_credit_allowance?: number;
          subscription_status?: string;
          subscription_provider?: string | null;
          customer_id?: string | null;
          subscription_id?: string | null;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      credit_transactions: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          action: string;
          model_used: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          action: string;
          model_used?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          action?: string;
          model_used?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          aspect_ratio: string;
          project_data: Json;
          thumbnail_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          aspect_ratio?: string;
          project_data: Json;
          thumbnail_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          aspect_ratio?: string;
          project_data?: Json;
          thumbnail_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Functions: {
      deduct_user_credits: {
        Args: {
          p_user_id: string;
          p_amount: number;
          p_action: string;
          p_model_used?: string;
        };
        Returns: {
          success: boolean;
          remaining_credits: number;
          error_message?: string;
        };
      };
    };
  };
}
