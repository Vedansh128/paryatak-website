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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          amount: number
          business_id: string
          contact_name: string
          created_at: string
          experience_id: string
          id: string
          number_of_people: number
          special_request: string
          status: string
          user_id: string
          visit_date: string
        }
        Insert: {
          amount?: number
          business_id: string
          contact_name?: string
          created_at?: string
          experience_id: string
          id?: string
          number_of_people?: number
          special_request?: string
          status?: string
          user_id: string
          visit_date: string
        }
        Update: {
          amount?: number
          business_id?: string
          contact_name?: string
          created_at?: string
          experience_id?: string
          id?: string
          number_of_people?: number
          special_request?: string
          status?: string
          user_id?: string
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string
          category: string
          city: string
          created_at: string
          description: string
          destination_slug: string | null
          id: string
          image: string
          lat: number | null
          lng: number | null
          name: string
          owner_id: string | null
          phone: string
          price_range: string
          profile_views: number
          rating: number
          services: string[]
          state: string
          verification_status: string
        }
        Insert: {
          address?: string
          category: string
          city: string
          created_at?: string
          description?: string
          destination_slug?: string | null
          id?: string
          image?: string
          lat?: number | null
          lng?: number | null
          name: string
          owner_id?: string | null
          phone?: string
          price_range?: string
          profile_views?: number
          rating?: number
          services?: string[]
          state: string
          verification_status?: string
        }
        Update: {
          address?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          destination_slug?: string | null
          id?: string
          image?: string
          lat?: number | null
          lng?: number | null
          name?: string
          owner_id?: string | null
          phone?: string
          price_range?: string
          profile_views?: number
          rating?: number
          services?: string[]
          state?: string
          verification_status?: string
        }
        Relationships: []
      }
      destinations: {
        Row: {
          best_time: string
          categories: string[]
          created_at: string
          crowd_level: string
          crowd_score: number
          description: string
          distance_note: string | null
          estimated_cost: number
          highlights: string[]
          id: string
          image: string
          is_free: boolean
          is_hidden_gem: boolean
          lat: number | null
          lng: number | null
          name: string
          near_of: string | null
          nearby_places: string[]
          popularity: number
          rating: number
          recommended_days: number
          slug: string
          state: string
          summary: string
          travel_styles: string[]
          why_visit: string | null
        }
        Insert: {
          best_time?: string
          categories?: string[]
          created_at?: string
          crowd_level?: string
          crowd_score?: number
          description: string
          distance_note?: string | null
          estimated_cost?: number
          highlights?: string[]
          id?: string
          image: string
          is_free?: boolean
          is_hidden_gem?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          near_of?: string | null
          nearby_places?: string[]
          popularity?: number
          rating?: number
          recommended_days?: number
          slug: string
          state: string
          summary: string
          travel_styles?: string[]
          why_visit?: string | null
        }
        Update: {
          best_time?: string
          categories?: string[]
          created_at?: string
          crowd_level?: string
          crowd_score?: number
          description?: string
          distance_note?: string | null
          estimated_cost?: number
          highlights?: string[]
          id?: string
          image?: string
          is_free?: boolean
          is_hidden_gem?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          near_of?: string | null
          nearby_places?: string[]
          popularity?: number
          rating?: number
          recommended_days?: number
          slug?: string
          state?: string
          summary?: string
          travel_styles?: string[]
          why_visit?: string | null
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          child_helpline: string | null
          created_at: string
          destination_name: string
          destination_slug: string
          disaster_management: string | null
          fire: string | null
          hospital: string | null
          id: string
          is_verified: boolean
          police: string | null
          state: string
          tourist_assistance: string | null
          women_helpline: string | null
        }
        Insert: {
          child_helpline?: string | null
          created_at?: string
          destination_name: string
          destination_slug: string
          disaster_management?: string | null
          fire?: string | null
          hospital?: string | null
          id?: string
          is_verified?: boolean
          police?: string | null
          state?: string
          tourist_assistance?: string | null
          women_helpline?: string | null
        }
        Update: {
          child_helpline?: string | null
          created_at?: string
          destination_name?: string
          destination_slug?: string
          disaster_management?: string | null
          fire?: string | null
          hospital?: string | null
          id?: string
          is_verified?: boolean
          police?: string | null
          state?: string
          tourist_assistance?: string | null
          women_helpline?: string | null
        }
        Relationships: []
      }
      experiences: {
        Row: {
          availability: string
          business_id: string
          category: string
          created_at: string
          description: string
          destination_slug: string | null
          duration: string
          id: string
          image: string
          is_active: boolean
          lat: number | null
          lng: number | null
          location: string
          name: string
          price: number
          rating: number
        }
        Insert: {
          availability?: string
          business_id: string
          category: string
          created_at?: string
          description?: string
          destination_slug?: string | null
          duration?: string
          id?: string
          image?: string
          is_active?: boolean
          lat?: number | null
          lng?: number | null
          location?: string
          name: string
          price?: number
          rating?: number
        }
        Update: {
          availability?: string
          business_id?: string
          category?: string
          created_at?: string
          description?: string
          destination_slug?: string | null
          duration?: string
          id?: string
          image?: string
          is_active?: boolean
          lat?: number | null
          lng?: number | null
          location?: string
          name?: string
          price?: number
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "experiences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          item_key: string
          item_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          home_city: string | null
          id: string
          interests: string[]
          name: string
        }
        Insert: {
          created_at?: string
          home_city?: string | null
          id: string
          interests?: string[]
          name?: string
        }
        Update: {
          created_at?: string
          home_city?: string | null
          id?: string
          interests?: string[]
          name?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          business_id: string | null
          comment: string
          created_at: string
          destination_slug: string | null
          experience_id: string | null
          id: string
          rating: number
          user_id: string
        }
        Insert: {
          author_name?: string
          business_id?: string | null
          comment?: string
          created_at?: string
          destination_slug?: string | null
          experience_id?: string | null
          id?: string
          rating: number
          user_id: string
        }
        Update: {
          author_name?: string
          business_id?: string | null
          comment?: string
          created_at?: string
          destination_slug?: string | null
          experience_id?: string | null
          id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          budget: number
          cost_breakdown: Json
          created_at: string
          crowd_preference: string
          days: number
          destination_name: string
          destination_slug: string
          end_date: string | null
          estimated_cost: number
          id: string
          interests: string[]
          itinerary: Json
          source: string
          start_date: string | null
          travel_style: string
          travelers: number
          user_id: string
        }
        Insert: {
          budget?: number
          cost_breakdown?: Json
          created_at?: string
          crowd_preference?: string
          days?: number
          destination_name: string
          destination_slug: string
          end_date?: string | null
          estimated_cost?: number
          id?: string
          interests?: string[]
          itinerary?: Json
          source?: string
          start_date?: string | null
          travel_style?: string
          travelers?: number
          user_id: string
        }
        Update: {
          budget?: number
          cost_breakdown?: Json
          created_at?: string
          crowd_preference?: string
          days?: number
          destination_name?: string
          destination_slug?: string
          end_date?: string | null
          estimated_cost?: number
          id?: string
          interests?: string[]
          itinerary?: Json
          source?: string
          start_date?: string | null
          travel_style?: string
          travelers?: number
          user_id?: string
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
      app_role: "tourist" | "business" | "admin"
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
      app_role: ["tourist", "business", "admin"],
    },
  },
} as const
