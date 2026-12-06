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
          full_name: string;
          business_name: string | null;
          phone: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          business_name?: string | null;
          phone?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          business_name?: string | null;
          phone?: string | null;
          created_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          contractor_id: string;
          project_name: string;
          client_name: string;
          client_phone: string | null;
          site_address: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          contractor_id: string;
          project_name: string;
          client_name: string;
          client_phone?: string | null;
          site_address?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          contractor_id?: string;
          project_name?: string;
          client_name?: string;
          client_phone?: string | null;
          site_address?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      scope_items: {
        Row: {
          id: string;
          project_id: string;
          item_name: string;
          location: string | null;
          quantity: number;
          unit: string;
          unit_rate: number;
          total_amount: number;
          specification: string | null;
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          item_name: string;
          location?: string | null;
          quantity?: number;
          unit: string;
          unit_rate?: number;
          total_amount?: number;
          specification?: string | null;
          source?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          item_name?: string;
          location?: string | null;
          quantity?: number;
          unit?: string;
          unit_rate?: number;
          total_amount?: number;
          specification?: string | null;
          source?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      client_requests: {
        Row: {
          id: string;
          project_id: string;
          request_text: string;
          request_date: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          request_text: string;
          request_date?: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          request_text?: string;
          request_date?: string;
          status?: string;
          created_at?: string;
        };
      };
      variations: {
        Row: {
          id: string;
          project_id: string;
          client_request_id: string | null;
          title: string;
          description: string | null;
          scope_item_id: string | null;
          ai_classification: string | null;
          contractor_classification: string | null;
          additional_quantity: number | null;
          unit: string | null;
          unit_rate: number | null;
          total_amount: number | null;
          status: string;
          approval_status: string;
          approval_token: string | null;
          approval_token_hash: string | null;
          approval_token_expires_at: string | null;
          client_decision: string | null;
          client_decision_at: string | null;
          client_comment: string | null;
          approved_version: number;
          current_version: number;
          pre_work_readiness_score: number;
          completion_readiness_score: number;
          billing_status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          client_request_id?: string | null;
          title: string;
          description?: string | null;
          scope_item_id?: string | null;
          ai_classification?: string | null;
          contractor_classification?: string | null;
          additional_quantity?: number | null;
          unit?: string | null;
          unit_rate?: number | null;
          total_amount?: number | null;
          status?: string;
          approval_status?: string;
          approval_token?: string | null;
          approval_token_hash?: string | null;
          approval_token_expires_at?: string | null;
          client_decision?: string | null;
          client_decision_at?: string | null;
          client_comment?: string | null;
          approved_version?: number;
          current_version?: number;
          pre_work_readiness_score?: number;
          completion_readiness_score?: number;
          billing_status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          client_request_id?: string | null;
          title?: string;
          description?: string | null;
          scope_item_id?: string | null;
          ai_classification?: string | null;
          contractor_classification?: string | null;
          additional_quantity?: number | null;
          unit?: string | null;
          unit_rate?: number | null;
          total_amount?: number | null;
          status?: string;
          approval_status?: string;
          approval_token?: string | null;
          approval_token_hash?: string | null;
          approval_token_expires_at?: string | null;
          client_decision?: string | null;
          client_decision_at?: string | null;
          client_comment?: string | null;
          approved_version?: number;
          current_version?: number;
          pre_work_readiness_score?: number;
          completion_readiness_score?: number;
          billing_status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      variation_files: {
        Row: {
          id: string;
          variation_id: string;
          file_url: string;
          file_type: string;
          evidence_stage: string;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          variation_id: string;
          file_url: string;
          file_type: string;
          evidence_stage: string;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          variation_id?: string;
          file_url?: string;
          file_type?: string;
          evidence_stage?: string;
          uploaded_at?: string;
        };
      };
      variation_events: {
        Row: {
          id: string;
          variation_id: string;
          event_type: string;
          event_details: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          variation_id: string;
          event_type: string;
          event_details?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          variation_id?: string;
          event_type?: string;
          event_details?: Json;
          created_at?: string;
        };
      };
    };
    Functions: {
      get_variation_by_approval_token: {
        Args: { token: string };
        Returns: Json;
      };
      submit_client_decision: {
        Args: { token: string; decision: string; comment?: string };
        Returns: Json;
      };
    };
  };
}
