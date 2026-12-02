
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "id": number,"name": string,"slug": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"name": string,"slug": string,"sort_order"?: number
                  }
                  Update: {
                    "id"?: never,"name"?: string,"slug"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "created_at": string,"email": string,"id": number,"message": string,"name": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"id"?: never,"message": string,"name": string,"phone"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"id"?: never,"message"?: string,"name"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"kit_items": {
                  Row: {
                    "id": number,"kit_id": number,"name": string,"position": number,"product_id": number | null,"quantity": number,"unit_price_cents": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"kit_id": number,"name": string,"position"?: number,"product_id"?: number | null,"quantity"?: number,"unit_price_cents"?: number | null
                  }
                  Update: {
                    "id"?: never,"kit_id"?: number,"name"?: string,"position"?: number,"product_id"?: number | null,"quantity"?: number,"unit_price_cents"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "kit_items_kit_id_fkey"
      columns: ["kit_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "kit_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"order_events": {
                  Row: {
                    "created_at": string,"id": number,"note": string | null,"order_id": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: never,"note"?: string | null,"order_id": string,"status": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: never,"note"?: string | null,"order_id"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "id": number,"image": string | null,"line_total_cents": number,"name": string,"order_id": string,"product_id": number | null,"quantity": number,"unit_price_cents": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"image"?: string | null,"line_total_cents": number,"name": string,"order_id": string,"product_id"?: number | null,"quantity": number,"unit_price_cents": number
                  }
                  Update: {
                    "id"?: never,"image"?: string | null,"line_total_cents"?: number,"name"?: string,"order_id"?: string,"product_id"?: number | null,"quantity"?: number,"unit_price_cents"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "address": string,"city": string,"confirmation_sent_at": string | null,"created_at": string,"currency": string,"email": string,"full_name": string,"id": string,"notes": string | null,"number": number,"paid_at": string | null,"phone": string,"postal_code": string,"shipping_cents": number,"status": string,"stripe_payment_intent": string | null,"stripe_session_id": string | null,"subtotal_cents": number,"total_cents": number,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"city": string,"confirmation_sent_at"?: string | null,"created_at"?: string,"currency"?: string,"email": string,"full_name": string,"id"?: string,"notes"?: string | null,"number"?: never,"paid_at"?: string | null,"phone": string,"postal_code": string,"shipping_cents"?: number,"status"?: string,"stripe_payment_intent"?: string | null,"stripe_session_id"?: string | null,"subtotal_cents": number,"total_cents": number,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "address"?: string,"city"?: string,"confirmation_sent_at"?: string | null,"created_at"?: string,"currency"?: string,"email"?: string,"full_name"?: string,"id"?: string,"notes"?: string | null,"number"?: never,"paid_at"?: string | null,"phone"?: string,"postal_code"?: string,"shipping_cents"?: number,"status"?: string,"stripe_payment_intent"?: string | null,"stripe_session_id"?: string | null,"subtotal_cents"?: number,"total_cents"?: number,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"products": {
                  Row: {
                    "active": boolean,"brand": string | null,"category_id": number | null,"created_at": string,"description": string | null,"featured": boolean,"id": number,"images": (string)[],"is_kit": boolean,"name": string,"price_cents": number | null,"regular_price_cents": number | null,"short_description": string | null,"sku": string | null,"slug": string,"source_id": number | null,"stock_status": string,"tags": (string)[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"brand"?: string | null,"category_id"?: number | null,"created_at"?: string,"description"?: string | null,"featured"?: boolean,"id"?: never,"images"?: (string)[],"is_kit"?: boolean,"name": string,"price_cents"?: number | null,"regular_price_cents"?: number | null,"short_description"?: string | null,"sku"?: string | null,"slug": string,"source_id"?: number | null,"stock_status"?: string,"tags"?: (string)[],"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"brand"?: string | null,"category_id"?: number | null,"created_at"?: string,"description"?: string | null,"featured"?: boolean,"id"?: never,"images"?: (string)[],"is_kit"?: boolean,"name"?: string,"price_cents"?: number | null,"regular_price_cents"?: number | null,"short_description"?: string | null,"sku"?: string | null,"slug"?: string,"source_id"?: number | null,"stock_status"?: string,"tags"?: (string)[],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "address": string | null,"city": string | null,"created_at": string,"email": string | null,"full_name": string | null,"id": string,"phone": string | null,"postal_code": string | null,"role": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id": string,"phone"?: string | null,"postal_code"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id"?: string,"phone"?: string | null,"postal_code"?: string | null,"role"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_content": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cancel_my_order":
{ Args: { "p_order_id": string }; Returns: undefined
                           },
"catalog_brands":
{ Args: { "p_category_slug"?: string }; Returns: {
              "brand": string,"total": number
            }[]
                           },
"category_counts":
{ Args: Record<PropertyKey, never>; Returns: {
              "min_price": number,"name": string,"slug": string,"sort_order": number,"total": number
            }[]
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"sales_by_day":
{ Args: { "p_days"?: number }; Returns: {
              "day": string,"orders": number,"revenue_cents": number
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
