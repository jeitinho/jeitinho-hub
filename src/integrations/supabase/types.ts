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
      access_codes: {
        Row: {
          access_count: number
          code_hash: string
          created_at: string
          expires_at: string | null
          id: string
          label: string | null
          last_access_at: string | null
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          code_hash: string
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          last_access_at?: string | null
          status?: string
          type?: string
        }
        Update: {
          access_count?: number
          code_hash?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          last_access_at?: string | null
          status?: string
          type?: string
        }
        Relationships: []
      }
      agent_runs: {
        Row: {
          agent: string
          created_at: string
          id: string
          report: string | null
          started_at: string
          status: string
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          agent: string
          created_at?: string
          id?: string
          report?: string | null
          started_at?: string
          status?: string
          summary?: string | null
        }
        Update: {
          agent?: string
          created_at?: string
          id?: string
          report?: string | null
          started_at?: string
          status?: string
          summary?: string | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          event: string
          id: number
          payload: Json | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: number
          payload?: Json | null
          session_id?: string | null
        }
        Update: {
          created_at?: string
          event?: string
          id?: number
          payload?: Json | null
          session_id?: string | null
        }
        Relationships: []
      }
      audience_contacts: {
        Row: {
          added_at: string | null
          age: number | null
          city: string | null
          consent_requested_at: string | null
          country: string | null
          created_at: string
          email: string | null
          engagement: string | null
          events_count: number | null
          external_ref: string | null
          first_name: string | null
          gender: string | null
          id: string
          last_name: string | null
          last_purchase_at: string | null
          newsletter_optin: boolean
          notifications_optin: boolean
          optin_at: string | null
          optin_token: string
          optout_at: string | null
          origin: string | null
          phone: string | null
          recency: string | null
          score: number | null
          segment: string
          tags: string[]
          tickets_count: number | null
          total_spent: number | null
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string | null
          age?: number | null
          city?: string | null
          consent_requested_at?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          engagement?: string | null
          events_count?: number | null
          external_ref?: string | null
          first_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          last_purchase_at?: string | null
          newsletter_optin?: boolean
          notifications_optin?: boolean
          optin_at?: string | null
          optin_token?: string
          optout_at?: string | null
          origin?: string | null
          phone?: string | null
          recency?: string | null
          score?: number | null
          segment?: string
          tags?: string[]
          tickets_count?: number | null
          total_spent?: number | null
          zone?: string | null
        }
        Update: {
          added_at?: string | null
          age?: number | null
          city?: string | null
          consent_requested_at?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          engagement?: string | null
          events_count?: number | null
          external_ref?: string | null
          first_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          last_purchase_at?: string | null
          newsletter_optin?: boolean
          notifications_optin?: boolean
          optin_at?: string | null
          optin_token?: string
          optout_at?: string | null
          origin?: string | null
          phone?: string | null
          recency?: string | null
          score?: number | null
          segment?: string
          tags?: string[]
          tickets_count?: number | null
          total_spent?: number | null
          zone?: string | null
        }
        Relationships: []
      }
      authors: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          is_active: boolean
          language: string | null
          location: string | null
          long_bio: string | null
          name: string
          photo_url: string | null
          role: string | null
          slug: string
          social: NonNullable<Json>
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          language?: string | null
          location?: string | null
          long_bio?: string | null
          name: string
          photo_url?: string | null
          role?: string | null
          slug: string
          social?: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          language?: string | null
          location?: string | null
          long_bio?: string | null
          name?: string
          photo_url?: string | null
          role?: string | null
          slug?: string
          social?: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "authors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_topic_proposals: {
        Row: {
          angle: string | null
          brief: string
          chosen_at: string | null
          created_at: string
          editorial_item_id: string | null
          id: string
          source_url: string | null
          title: string
          token: string
          week: string
          why_now: string | null
        }
        ComputedFields: never
        Insert: {
          angle?: string | null
          brief: string
          chosen_at?: string | null
          created_at?: string
          editorial_item_id?: string | null
          id?: string
          source_url?: string | null
          title: string
          token?: string
          week: string
          why_now?: string | null
        }
        Update: {
          angle?: string | null
          brief?: string
          chosen_at?: string | null
          created_at?: string
          editorial_item_id?: string | null
          id?: string
          source_url?: string | null
          title?: string
          token?: string
          week?: string
          why_now?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_topic_proposals_editorial_item_id_fkey"
            columns: ["editorial_item_id"]
            isOneToOne: false
            referencedRelation: "editorial_items"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          amount_due: number
          consent_media: boolean
          created_at: string
          email: string
          id: string
          instagram: string | null
          items: NonNullable<Json>
          nb_travelers: number
          nom: string
          payment_method: string
          payment_mode: string
          prenom: string
          ref: string | null
          reference: string
          status: string
          subtotal: number
          telephone: string
          travelers: NonNullable<Json>
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          amount_due?: number
          consent_media?: boolean
          created_at?: string
          email: string
          id?: string
          instagram?: string | null
          items?: NonNullable<Json>
          nb_travelers?: number
          nom: string
          payment_method: string
          payment_mode: string
          prenom: string
          ref?: string | null
          reference: string
          status?: string
          subtotal?: number
          telephone: string
          travelers?: NonNullable<Json>
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          amount_due?: number
          consent_media?: boolean
          created_at?: string
          email?: string
          id?: string
          instagram?: string | null
          items?: NonNullable<Json>
          nb_travelers?: number
          nom?: string
          payment_method?: string
          payment_mode?: string
          prenom?: string
          ref?: string | null
          reference?: string
          status?: string
          subtotal?: number
          telephone?: string
          travelers?: NonNullable<Json>
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          all_day: boolean
          client_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string | null
          id: string
          kind: string
          location: string | null
          related_content_id: string | null
          related_trip_id: string | null
          starts_at: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          location?: string | null
          related_content_id?: string | null
          related_trip_id?: string | null
          starts_at: string
          title: string
          updated_at?: string
        }
        Update: {
          all_day?: boolean
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          location?: string | null
          related_content_id?: string | null
          related_trip_id?: string | null
          starts_at?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_related_trip_id_fkey"
            columns: ["related_trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      channels: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          kind: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      chapter_translations: {
        Row: {
          chapter_id: string
          created_at: string
          id: string
          intro: string | null
          language: string
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          created_at?: string
          id?: string
          intro?: string | null
          language: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          chapter_id?: string
          created_at?: string
          id?: string
          intro?: string | null
          language?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapter_translations_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          cover_media: string | null
          created_at: string
          id: string
          intro: string | null
          number: string
          position: number
          slug: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_media?: string | null
          created_at?: string
          id?: string
          intro?: string | null
          number: string
          position: number
          slug: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_media?: string | null
          created_at?: string
          id?: string
          intro?: string | null
          number?: string
          position?: number
          slug?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          assigned_to: string | null
          auth_user_id: string | null
          billing_address: string | null
          company_name: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          last_contact_at: string | null
          legal_type: string
          notes: string | null
          phone: string | null
          siret: string | null
          source: string | null
          stage: string
          status: string
          tags: string[]
          updated_at: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          auth_user_id?: string | null
          billing_address?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          last_contact_at?: string | null
          legal_type?: string
          notes?: string | null
          phone?: string | null
          siret?: string | null
          source?: string | null
          stage?: string
          status?: string
          tags?: string[]
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          assigned_to?: string | null
          auth_user_id?: string | null
          billing_address?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          last_contact_at?: string | null
          legal_type?: string
          notes?: string | null
          phone?: string | null
          siret?: string | null
          source?: string | null
          stage?: string
          status?: string
          tags?: string[]
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      confirmation_outbox: {
        Row: {
          attempts: number
          created_at: string
          id: string
          kind: string
          last_error: string | null
          ref: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          ref: string
          sent_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          ref?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      content_categories: {
        Row: {
          created_at: string
          description: string | null
          faq: NonNullable<Json>
          id: string
          intro: string | null
          name: string
          parent_id: string | null
          scope: NonNullable<Json>
          slug: string
          sort_order: number
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          faq?: NonNullable<Json>
          id?: string
          intro?: string | null
          name: string
          parent_id?: string | null
          scope?: NonNullable<Json>
          slug: string
          sort_order?: number
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          faq?: NonNullable<Json>
          id?: string
          intro?: string | null
          name?: string
          parent_id?: string | null
          scope?: NonNullable<Json>
          slug?: string
          sort_order?: number
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "content_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      content_comments: {
        Row: {
          author_id: string
          body: string
          content_id: string
          created_at: string
          id: string
          mentions: NonNullable<Json>
          parent_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          selection: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          content_id: string
          created_at?: string
          id?: string
          mentions?: NonNullable<Json>
          parent_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          selection?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          content_id?: string
          created_at?: string
          id?: string
          mentions?: NonNullable<Json>
          parent_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          selection?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_comments_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "content_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_comments_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_media: {
        Row: {
          alt: string | null
          caption: string | null
          content_id: string
          created_at: string
          id: string
          media_id: string
          metadata: NonNullable<Json>
          position: number
          role: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          caption?: string | null
          content_id: string
          created_at?: string
          id?: string
          media_id: string
          metadata?: NonNullable<Json>
          position?: number
          role?: string
        }
        Update: {
          alt?: string | null
          caption?: string | null
          content_id?: string
          created_at?: string
          id?: string
          media_id?: string
          metadata?: NonNullable<Json>
          position?: number
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_media_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_media_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
        ]
      }
      content_poles: {
        Row: {
          channels: string[]
          code: string
          is_active: boolean
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          channels?: string[]
          code: string
          is_active?: boolean
          label: string
          sort_order?: number
        }
        Update: {
          channels?: string[]
          code?: string
          is_active?: boolean
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      content_revisions: {
        Row: {
          content_id: string
          created_at: string
          editor_id: string | null
          from_status: string | null
          id: string
          note: string | null
          snapshot: Json | null
          to_status: string | null
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          editor_id?: string | null
          from_status?: string | null
          id?: string
          note?: string | null
          snapshot?: Json | null
          to_status?: string | null
        }
        Update: {
          content_id?: string
          created_at?: string
          editor_id?: string | null
          from_status?: string | null
          id?: string
          note?: string | null
          snapshot?: Json | null
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_revisions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_revisions_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contents: {
        Row: {
          assignee_id: string | null
          author_id: string | null
          body_json: NonNullable<Json>
          body_markdown: string | null
          body_sections: NonNullable<Json>
          canonical_url: string | null
          category_id: string | null
          cover_media_id: string | null
          created_at: string
          created_by: string | null
          excerpt: string | null
          experience_id: string | null
          hashtags: NonNullable<Json>
          id: string
          language: string
          metadata: NonNullable<Json>
          og_image_media_id: string | null
          parent_content_id: string | null
          published_at: string | null
          raw_caption: string | null
          reading_time_min: number | null
          scheduled_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          status: string
          subtitle: string | null
          tags: NonNullable<Json>
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          author_id?: string | null
          body_json?: NonNullable<Json>
          body_markdown?: string | null
          body_sections?: NonNullable<Json>
          canonical_url?: string | null
          category_id?: string | null
          cover_media_id?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          experience_id?: string | null
          hashtags?: NonNullable<Json>
          id?: string
          language?: string
          metadata?: NonNullable<Json>
          og_image_media_id?: string | null
          parent_content_id?: string | null
          published_at?: string | null
          raw_caption?: string | null
          reading_time_min?: number | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          status?: string
          subtitle?: string | null
          tags?: NonNullable<Json>
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          author_id?: string | null
          body_json?: NonNullable<Json>
          body_markdown?: string | null
          body_sections?: NonNullable<Json>
          canonical_url?: string | null
          category_id?: string | null
          cover_media_id?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          experience_id?: string | null
          hashtags?: NonNullable<Json>
          id?: string
          language?: string
          metadata?: NonNullable<Json>
          og_image_media_id?: string | null
          parent_content_id?: string | null
          published_at?: string | null
          raw_caption?: string | null
          reading_time_min?: number | null
          scheduled_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          status?: string
          subtitle?: string | null
          tags?: NonNullable<Json>
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contents_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "content_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_cover_media_id_fkey"
            columns: ["cover_media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_og_image_media_id_fkey"
            columns: ["og_image_media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_parent_content_id_fkey"
            columns: ["parent_content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_tasks: {
        Row: {
          channel: string
          client_id: string | null
          created_at: string
          created_by: string | null
          dedupe_key: string | null
          due_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          kind: string
          lead_id: string | null
          message_draft: string | null
          partner_id: string | null
          prospect_id: string | null
          quote_id: string | null
          stage: number | null
          status: string
          title: string
          trip_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          dedupe_key?: string | null
          due_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          kind?: string
          lead_id?: string | null
          message_draft?: string | null
          partner_id?: string | null
          prospect_id?: string | null
          quote_id?: string | null
          stage?: number | null
          status?: string
          title: string
          trip_id?: string | null
          updated_at?: string
        }
        Update: {
          channel?: string
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          dedupe_key?: string | null
          due_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          kind?: string
          lead_id?: string | null
          message_draft?: string | null
          partner_id?: string | null
          prospect_id?: string | null
          quote_id?: string | null
          stage?: number | null
          status?: string
          title?: string
          trip_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_tasks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_briefs: {
        Row: {
          content: string
          created_at: string
          day: string
          sent_at: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          day: string
          sent_at?: string | null
          source?: string
        }
        Update: {
          content?: string
          created_at?: string
          day?: string
          sent_at?: string | null
          source?: string
        }
        Relationships: []
      }
      devis_nordeste: {
        Row: {
          activites: string[] | null
          budget_personne: string | null
          consent_media: boolean
          created_at: string | null
          date_depart: string | null
          duree: string | null
          email: string
          id: string
          instagram: string | null
          message: string | null
          nb_voyageurs: number
          niveau_confort: string | null
          nom: string
          notes_internes: string | null
          prenom: string
          ref: string | null
          statut: string | null
          telephone: string
          type_vehicule: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          villes_souhaitees: string[] | null
        }
        ComputedFields: never
        Insert: {
          activites?: string[] | null
          budget_personne?: string | null
          consent_media?: boolean
          created_at?: string | null
          date_depart?: string | null
          duree?: string | null
          email: string
          id?: string
          instagram?: string | null
          message?: string | null
          nb_voyageurs?: number
          niveau_confort?: string | null
          nom: string
          notes_internes?: string | null
          prenom: string
          ref?: string | null
          statut?: string | null
          telephone: string
          type_vehicule?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          villes_souhaitees?: string[] | null
        }
        Update: {
          activites?: string[] | null
          budget_personne?: string | null
          consent_media?: boolean
          created_at?: string | null
          date_depart?: string | null
          duree?: string | null
          email?: string
          id?: string
          instagram?: string | null
          message?: string | null
          nb_voyageurs?: number
          niveau_confort?: string | null
          nom?: string
          notes_internes?: string | null
          prenom?: string
          ref?: string | null
          statut?: string | null
          telephone?: string
          type_vehicule?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          villes_souhaitees?: string[] | null
        }
        Relationships: []
      }
      editorial_items: {
        Row: {
          channel: string | null
          collection: string | null
          created_at: string
          deadline: string | null
          done_token: string
          experience_id: string | null
          external_ref: string | null
          id: string
          kind: string
          notes: string | null
          owner: string | null
          planned_at: string | null
          priority: string | null
          reminded_at: string | null
          source_url: string | null
          status: string
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          collection?: string | null
          created_at?: string
          deadline?: string | null
          done_token?: string
          experience_id?: string | null
          external_ref?: string | null
          id?: string
          kind?: string
          notes?: string | null
          owner?: string | null
          planned_at?: string | null
          priority?: string | null
          reminded_at?: string | null
          source_url?: string | null
          status?: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          channel?: string | null
          collection?: string | null
          created_at?: string
          deadline?: string | null
          done_token?: string
          experience_id?: string | null
          external_ref?: string | null
          id?: string
          kind?: string
          notes?: string | null
          owner?: string | null
          planned_at?: string | null
          priority?: string | null
          reminded_at?: string | null
          source_url?: string | null
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "editorial_items_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          idempotency_key: string | null
          message_id: string | null
          metadata: NonNullable<Json>
          recipient_email: string
          status: string
          template_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: NonNullable<Json>
          recipient_email: string
          status: string
          template_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: NonNullable<Json>
          recipient_email?: string
          status?: string
          template_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          token: string
          updated_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          token: string
          updated_at?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          token?: string
          updated_at?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_partner_sales: {
        Row: {
          created_at: string
          event_id: string
          id: string
          note: string | null
          paid: boolean
          paid_at: string | null
          partner_id: string | null
          partner_name: string
          tickets: number
          updated_at: string
          vip_revenue: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          note?: string | null
          paid?: boolean
          paid_at?: string | null
          partner_id?: string | null
          partner_name: string
          tickets?: number
          updated_at?: string
          vip_revenue?: number
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          note?: string | null
          paid?: boolean
          paid_at?: string | null
          partner_id?: string | null
          partner_name?: string
          tickets?: number
          updated_at?: string
          vip_revenue?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_partner_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_partner_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_partner_sales_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      event_promo_codes: {
        Row: {
          code: string
          created_at: string
          discount_pct: number
          event_id: string
          id: string
          paid: boolean
          partner_id: string | null
          platform: string
          revenue: number
          uses: number
          vip_revenue: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_pct?: number
          event_id: string
          id?: string
          paid?: boolean
          partner_id?: string | null
          platform?: string
          revenue?: number
          uses?: number
          vip_revenue?: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_pct?: number
          event_id?: string
          id?: string
          paid?: boolean
          partner_id?: string | null
          platform?: string
          revenue?: number
          uses?: number
          vip_revenue?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_promo_codes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_promo_codes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_promo_codes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      event_settlements: {
        Row: {
          bar_revenue: number
          drinks_cost: number
          event_id: string
          house_costs: number
          notes: string | null
          other_costs: number
          ticket_revenue: number
          updated_at: string
          vip_revenue: number
        }
        ComputedFields: never
        Insert: {
          bar_revenue?: number
          drinks_cost?: number
          event_id: string
          house_costs?: number
          notes?: string | null
          other_costs?: number
          ticket_revenue?: number
          updated_at?: string
          vip_revenue?: number
        }
        Update: {
          bar_revenue?: number
          drinks_cost?: number
          event_id?: string
          house_costs?: number
          notes?: string | null
          other_costs?: number
          ticket_revenue?: number
          updated_at?: string
          vip_revenue?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_settlements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_settlements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_ticket_counts: {
        Row: {
          channel: string
          event_id: string
          id: string
          note: string | null
          recorded_at: string
          revenue: number | null
          source: string
          tickets: number
          vip_revenue: number | null
          vip_tables: number
        }
        ComputedFields: never
        Insert: {
          channel: string
          event_id: string
          id?: string
          note?: string | null
          recorded_at?: string
          revenue?: number | null
          source?: string
          tickets?: number
          vip_revenue?: number | null
          vip_tables?: number
        }
        Update: {
          channel?: string
          event_id?: string
          id?: string
          note?: string | null
          recorded_at?: string
          revenue?: number | null
          source?: string
          tickets?: number
          vip_revenue?: number | null
          vip_tables?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_ticket_counts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_ticket_counts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_ticket_lots: {
        Row: {
          event_id: string
          id: string
          name: string
          notes: string | null
          price: number
          quantity: number | null
          sales_end: string | null
          sales_start: string | null
          sort: number
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          name: string
          notes?: string | null
          price: number
          quantity?: number | null
          sales_end?: string | null
          sales_start?: string | null
          sort?: number
        }
        Update: {
          event_id?: string
          id?: string
          name?: string
          notes?: string | null
          price?: number
          quantity?: number | null
          sales_end?: string | null
          sales_start?: string | null
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_ticket_lots_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_ticket_lots_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tracking_links: {
        Row: {
          created_at: string
          event_id: string
          id: string
          label: string
          partner_id: string | null
          url: string
          utm_source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          label: string
          partner_id?: string | null
          url: string
          utm_source: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          label?: string
          partner_id?: string | null
          url?: string
          utm_source?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tracking_links_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          cofounder_share_pct: number
          created_at: string
          currency: string
          door_price: number | null
          edition: string | null
          ends_at: string | null
          id: string
          name: string
          neighborhood: string | null
          notes: string | null
          partner_ticket_commission: number
          partner_vip_commission_pct: number
          presale_target: number | null
          shotgun_event_id: string | null
          starts_at: string
          status: string
          sympla_event_id: string | null
          updated_at: string
          venue: string | null
          venue_share_pct: number
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          cofounder_share_pct?: number
          created_at?: string
          currency?: string
          door_price?: number | null
          edition?: string | null
          ends_at?: string | null
          id?: string
          name: string
          neighborhood?: string | null
          notes?: string | null
          partner_ticket_commission?: number
          partner_vip_commission_pct?: number
          presale_target?: number | null
          shotgun_event_id?: string | null
          starts_at: string
          status?: string
          sympla_event_id?: string | null
          updated_at?: string
          venue?: string | null
          venue_share_pct?: number
        }
        Update: {
          capacity?: number | null
          cofounder_share_pct?: number
          created_at?: string
          currency?: string
          door_price?: number | null
          edition?: string | null
          ends_at?: string | null
          id?: string
          name?: string
          neighborhood?: string | null
          notes?: string | null
          partner_ticket_commission?: number
          partner_vip_commission_pct?: number
          presale_target?: number | null
          shotgun_event_id?: string | null
          starts_at?: string
          status?: string
          sympla_event_id?: string | null
          updated_at?: string
          venue?: string | null
          venue_share_pct?: number
        }
        Relationships: []
      }
      experiences: {
        Row: {
          category: string | null
          city: string | null
          commission_basis: string
          commission_pct: number | null
          conditions: NonNullable<Json>
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          duration: string | null
          exclusions: NonNullable<Json>
          experience_type: string | null
          faq: NonNullable<Json>
          fixed_cost: number | null
          gallery: NonNullable<Json>
          id: string
          inclusions: NonNullable<Json>
          is_excursion: boolean
          is_published: boolean
          level: string | null
          location: string | null
          max_group_size: number | null
          meeting_points: NonNullable<Json>
          min_age: number | null
          moment: string | null
          neighborhood: string | null
          partner_id: string | null
          price_from: number | null
          price_model: string
          privatisable: boolean
          requires_driver: boolean
          seo_description: string | null
          seo_title: string | null
          short_description: string | null
          slug: string
          supplier_cost: number | null
          supplier_net: number | null
          tags: string[]
          theme: string | null
          title: string
          updated_at: string
          variant_of: string | null
          videos: NonNullable<Json>
          with_who: string[] | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          city?: string | null
          commission_basis?: string
          commission_pct?: number | null
          conditions?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          duration?: string | null
          exclusions?: NonNullable<Json>
          experience_type?: string | null
          faq?: NonNullable<Json>
          fixed_cost?: number | null
          gallery?: NonNullable<Json>
          id?: string
          inclusions?: NonNullable<Json>
          is_excursion?: boolean
          is_published?: boolean
          level?: string | null
          location?: string | null
          max_group_size?: number | null
          meeting_points?: NonNullable<Json>
          min_age?: number | null
          moment?: string | null
          neighborhood?: string | null
          partner_id?: string | null
          price_from?: number | null
          price_model?: string
          privatisable?: boolean
          requires_driver?: boolean
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug: string
          supplier_cost?: number | null
          supplier_net?: number | null
          tags?: string[]
          theme?: string | null
          title: string
          updated_at?: string
          variant_of?: string | null
          videos?: NonNullable<Json>
          with_who?: string[] | null
        }
        Update: {
          category?: string | null
          city?: string | null
          commission_basis?: string
          commission_pct?: number | null
          conditions?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          duration?: string | null
          exclusions?: NonNullable<Json>
          experience_type?: string | null
          faq?: NonNullable<Json>
          fixed_cost?: number | null
          gallery?: NonNullable<Json>
          id?: string
          inclusions?: NonNullable<Json>
          is_excursion?: boolean
          is_published?: boolean
          level?: string | null
          location?: string | null
          max_group_size?: number | null
          meeting_points?: NonNullable<Json>
          min_age?: number | null
          moment?: string | null
          neighborhood?: string | null
          partner_id?: string | null
          price_from?: number | null
          price_model?: string
          privatisable?: boolean
          requires_driver?: boolean
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug?: string
          supplier_cost?: number | null
          supplier_net?: number | null
          tags?: string[]
          theme?: string | null
          title?: string
          updated_at?: string
          variant_of?: string | null
          videos?: NonNullable<Json>
          with_who?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "experiences_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experiences_variant_of_fkey"
            columns: ["variant_of"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
        ]
      }
      ig_accounts: {
        Row: {
          channel: string
          ig_user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          ig_user_id: string
          username: string
        }
        Update: {
          channel?: string
          ig_user_id?: string
          username?: string
        }
        Relationships: []
      }
      ig_media: {
        Row: {
          caption: string | null
          channel: string
          comments_count: number | null
          editorial_item_id: string | null
          first_seen_at: string
          id: string
          ig_user_id: string
          kind: string
          like_count: number | null
          media_type: string | null
          permalink: string | null
          posted_at: string
          product_type: string | null
          raw: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          channel: string
          comments_count?: number | null
          editorial_item_id?: string | null
          first_seen_at?: string
          id: string
          ig_user_id: string
          kind: string
          like_count?: number | null
          media_type?: string | null
          permalink?: string | null
          posted_at: string
          product_type?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Update: {
          caption?: string | null
          channel?: string
          comments_count?: number | null
          editorial_item_id?: string | null
          first_seen_at?: string
          id?: string
          ig_user_id?: string
          kind?: string
          like_count?: number | null
          media_type?: string | null
          permalink?: string | null
          posted_at?: string
          product_type?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ig_media_editorial_item_id_fkey"
            columns: ["editorial_item_id"]
            isOneToOne: true
            referencedRelation: "editorial_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ig_media_ig_user_id_fkey"
            columns: ["ig_user_id"]
            isOneToOne: false
            referencedRelation: "ig_accounts"
            referencedColumns: ["ig_user_id"]
          },
        ]
      }
      invoice_lines: {
        Row: {
          created_at: string
          currency: string
          exclusions: string[]
          experience_id: string | null
          id: string
          inclusions: string[]
          invoice_id: string
          label: string
          position: number
          quantity: number
          service_id: string | null
          ticket_offer_id: string | null
          ticket_offer_variant_id: string | null
          unit: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          exclusions?: string[]
          experience_id?: string | null
          id?: string
          inclusions?: string[]
          invoice_id: string
          label: string
          position?: number
          quantity?: number
          service_id?: string | null
          ticket_offer_id?: string | null
          ticket_offer_variant_id?: string | null
          unit?: string
          unit_price?: number
        }
        Update: {
          created_at?: string
          currency?: string
          exclusions?: string[]
          experience_id?: string | null
          id?: string
          inclusions?: string[]
          invoice_id?: string
          label?: string
          position?: number
          quantity?: number
          service_id?: string | null
          ticket_offer_id?: string | null
          ticket_offer_variant_id?: string | null
          unit?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_lines_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_lines_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_lines_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_lines_ticket_offer_id_fkey"
            columns: ["ticket_offer_id"]
            isOneToOne: false
            referencedRelation: "ticket_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_lines_ticket_offer_variant_id_fkey"
            columns: ["ticket_offer_variant_id"]
            isOneToOne: false
            referencedRelation: "ticket_offer_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_number_sequences: {
        Row: {
          next_number: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          next_number?: number
          updated_at?: string
          year: number
        }
        Update: {
          next_number?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      invoices: {
        Row: {
          billing_address: string | null
          billing_company_name: string | null
          billing_legal_type: string
          billing_name: string
          billing_siret: string | null
          billing_vat_number: string | null
          booking_id: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          due_date: string | null
          id: string
          issue_date: string
          language: string
          notes: string | null
          number: string
          paid_at: string | null
          quote_id: string | null
          sale_id: string | null
          status: string
          title: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_address?: string | null
          billing_company_name?: string | null
          billing_legal_type?: string
          billing_name: string
          billing_siret?: string | null
          billing_vat_number?: string | null
          booking_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          due_date?: string | null
          id?: string
          issue_date?: string
          language?: string
          notes?: string | null
          number: string
          paid_at?: string | null
          quote_id?: string | null
          sale_id?: string | null
          status?: string
          title: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          billing_address?: string | null
          billing_company_name?: string | null
          billing_legal_type?: string
          billing_name?: string
          billing_siret?: string | null
          billing_vat_number?: string | null
          booking_id?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          due_date?: string | null
          id?: string
          issue_date?: string
          language?: string
          notes?: string | null
          number?: string
          paid_at?: string | null
          quote_id?: string | null
          sale_id?: string | null
          status?: string
          title?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          activities: string[]
          assigned_to: string | null
          campaign: string | null
          consent_media: boolean
          created_at: string
          email: string | null
          estimated_value: number | null
          external_ref: string | null
          id: string
          instagram: string | null
          last_contact_at: string | null
          message: string | null
          name: string | null
          next_action: string | null
          next_action_at: string | null
          party_size: number | null
          phone: string | null
          pipeline_stage: string
          priority: string
          processed_at: string | null
          prospect_id: string | null
          raw_payload: NonNullable<Json>
          received_at: string
          request_type: string | null
          score: number
          score_breakdown: NonNullable<Json>
          source: string
          status: Database["public"]["Enums"]["lead_status"]
          travel_end: string | null
          travel_start: string | null
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          activities?: string[]
          assigned_to?: string | null
          campaign?: string | null
          consent_media?: boolean
          created_at?: string
          email?: string | null
          estimated_value?: number | null
          external_ref?: string | null
          id?: string
          instagram?: string | null
          last_contact_at?: string | null
          message?: string | null
          name?: string | null
          next_action?: string | null
          next_action_at?: string | null
          party_size?: number | null
          phone?: string | null
          pipeline_stage?: string
          priority?: string
          processed_at?: string | null
          prospect_id?: string | null
          raw_payload?: NonNullable<Json>
          received_at?: string
          request_type?: string | null
          score?: number
          score_breakdown?: NonNullable<Json>
          source?: string
          status?: Database["public"]["Enums"]["lead_status"]
          travel_end?: string | null
          travel_start?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          activities?: string[]
          assigned_to?: string | null
          campaign?: string | null
          consent_media?: boolean
          created_at?: string
          email?: string | null
          estimated_value?: number | null
          external_ref?: string | null
          id?: string
          instagram?: string | null
          last_contact_at?: string | null
          message?: string | null
          name?: string | null
          next_action?: string | null
          next_action_at?: string | null
          party_size?: number | null
          phone?: string | null
          pipeline_stage?: string
          priority?: string
          processed_at?: string | null
          prospect_id?: string | null
          raw_payload?: NonNullable<Json>
          received_at?: string
          request_type?: string | null
          score?: number
          score_breakdown?: NonNullable<Json>
          source?: string
          status?: Database["public"]["Enums"]["lead_status"]
          travel_end?: string | null
          travel_start?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_sessions: {
        Row: {
          code_id: string
          created_at: string
          expires_at: string
          id: string
          last_chapter: string | null
          last_section: string | null
          last_seen_at: string
          scope: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          code_id: string
          created_at?: string
          expires_at: string
          id?: string
          last_chapter?: string | null
          last_section?: string | null
          last_seen_at?: string
          scope?: string
          token_hash: string
        }
        Update: {
          code_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          last_chapter?: string | null
          last_section?: string | null
          last_seen_at?: string
          scope?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "manual_sessions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_visual_assets: {
        Row: {
          alt: string | null
          asset_key: string
          category: string
          created_at: string
          id: string
          page_slug: string | null
          position: number | null
          required: boolean
          source: string | null
          status: string
          type: string | null
          updated_at: string
          url: string | null
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          asset_key: string
          category: string
          created_at?: string
          id?: string
          page_slug?: string | null
          position?: number | null
          required?: boolean
          source?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          url?: string | null
          variant?: string | null
        }
        Update: {
          alt?: string | null
          asset_key?: string
          category?: string
          created_at?: string
          id?: string
          page_slug?: string | null
          position?: number | null
          required?: boolean
          source?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          url?: string | null
          variant?: string | null
        }
        Relationships: []
      }
      media: {
        Row: {
          alt: string | null
          caption: string | null
          copyright: string | null
          created_at: string
          drive_url: string | null
          file_name: string
          height: number | null
          id: string
          kind: string
          mime_type: string | null
          orientation: string | null
          photographer: string | null
          size_bytes: number | null
          storage_path: string
          tags: string[] | null
          updated_at: string | null
          uploaded_by: string | null
          url: string
          used_count: number
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          caption?: string | null
          copyright?: string | null
          created_at?: string
          drive_url?: string | null
          file_name: string
          height?: number | null
          id?: string
          kind?: string
          mime_type?: string | null
          orientation?: string | null
          photographer?: string | null
          size_bytes?: number | null
          storage_path: string
          tags?: string[] | null
          updated_at?: string | null
          uploaded_by?: string | null
          url: string
          used_count?: number
          width?: number | null
        }
        Update: {
          alt?: string | null
          caption?: string | null
          copyright?: string | null
          created_at?: string
          drive_url?: string | null
          file_name?: string
          height?: number | null
          id?: string
          kind?: string
          mime_type?: string | null
          orientation?: string | null
          photographer?: string | null
          size_bytes?: number | null
          storage_path?: string
          tags?: string[] | null
          updated_at?: string | null
          uploaded_by?: string | null
          url?: string
          used_count?: number
          width?: number | null
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt: string | null
          caption: string | null
          chapter_slug: string | null
          created_at: string
          crop: Json | null
          id: string
          key: string
          mobile_crop: Json | null
          position: number | null
          source: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          caption?: string | null
          chapter_slug?: string | null
          created_at?: string
          crop?: Json | null
          id?: string
          key: string
          mobile_crop?: Json | null
          position?: number | null
          source?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          alt?: string | null
          caption?: string | null
          chapter_slug?: string | null
          created_at?: string
          crop?: Json | null
          id?: string
          key?: string
          mobile_crop?: Json | null
          position?: number | null
          source?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      ota_bookings: {
        Row: {
          activity_language: string | null
          activity_title: string | null
          booking_ref: string
          checked_in_at: string | null
          checked_in_by: string | null
          checkin_status: string | null
          client_id: string | null
          created_at: string
          currency: string | null
          guide_id: string | null
          id: string
          lead_email: string | null
          lead_language: string | null
          lead_name: string | null
          lead_phone: string | null
          listing_id: string | null
          notes: string | null
          participants: number | null
          participants_detail: string | null
          partner_id: string | null
          platform: string
          price: number | null
          review_requested: boolean
          source_email_id: string | null
          start_at: string | null
          status: string
          supplier_ref: string | null
          updated_at: string
          ota_guide_draft: string | null
        }
        ComputedFields: "ota_guide_draft"
        Insert: {
          activity_language?: string | null
          activity_title?: string | null
          booking_ref: string
          checked_in_at?: string | null
          checked_in_by?: string | null
          checkin_status?: string | null
          client_id?: string | null
          created_at?: string
          currency?: string | null
          guide_id?: string | null
          id?: string
          lead_email?: string | null
          lead_language?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          listing_id?: string | null
          notes?: string | null
          participants?: number | null
          participants_detail?: string | null
          partner_id?: string | null
          platform?: string
          price?: number | null
          review_requested?: boolean
          source_email_id?: string | null
          start_at?: string | null
          status?: string
          supplier_ref?: string | null
          updated_at?: string
        }
        Update: {
          activity_language?: string | null
          activity_title?: string | null
          booking_ref?: string
          checked_in_at?: string | null
          checked_in_by?: string | null
          checkin_status?: string | null
          client_id?: string | null
          created_at?: string
          currency?: string | null
          guide_id?: string | null
          id?: string
          lead_email?: string | null
          lead_language?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          listing_id?: string | null
          notes?: string | null
          participants?: number | null
          participants_detail?: string | null
          partner_id?: string | null
          platform?: string
          price?: number | null
          review_requested?: boolean
          source_email_id?: string | null
          start_at?: string | null
          status?: string
          supplier_ref?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ota_bookings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ota_bookings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "ota_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ota_bookings_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      ota_listings: {
        Row: {
          bookings_count: number
          created_at: string
          experience_id: string | null
          external_id: string | null
          id: string
          issue: string | null
          last_checked_at: string | null
          meeting_point: string | null
          notes: string | null
          platform: string
          prep_note: string | null
          rating: number | null
          reviews_count: number
          status: string
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          bookings_count?: number
          created_at?: string
          experience_id?: string | null
          external_id?: string | null
          id?: string
          issue?: string | null
          last_checked_at?: string | null
          meeting_point?: string | null
          notes?: string | null
          platform?: string
          prep_note?: string | null
          rating?: number | null
          reviews_count?: number
          status?: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          bookings_count?: number
          created_at?: string
          experience_id?: string | null
          external_id?: string | null
          id?: string
          issue?: string | null
          last_checked_at?: string | null
          meeting_point?: string | null
          notes?: string | null
          platform?: string
          prep_note?: string | null
          rating?: number | null
          reviews_count?: number
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ota_listings_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_ledger_entries: {
        Row: {
          apporteur_id: string | null
          cash_status: string
          created_at: string
          created_by: string | null
          direct_cost: number
          expected_amount: number | null
          expected_currency: string | null
          expected_on: string | null
          guide_id: string | null
          guided_internally: boolean
          id: string
          label: string
          notes: string | null
          occurred_on: string
          original_amount: number | null
          original_currency: string | null
          received_on: string | null
          revenue: number
          source_id: string | null
          source_type: string
          updated_at: string
          vehicle_used: boolean
        }
        ComputedFields: never
        Insert: {
          apporteur_id?: string | null
          cash_status?: string
          created_at?: string
          created_by?: string | null
          direct_cost?: number
          expected_amount?: number | null
          expected_currency?: string | null
          expected_on?: string | null
          guide_id?: string | null
          guided_internally?: boolean
          id?: string
          label: string
          notes?: string | null
          occurred_on?: string
          original_amount?: number | null
          original_currency?: string | null
          received_on?: string | null
          revenue?: number
          source_id?: string | null
          source_type?: string
          updated_at?: string
          vehicle_used?: boolean
        }
        Update: {
          apporteur_id?: string | null
          cash_status?: string
          created_at?: string
          created_by?: string | null
          direct_cost?: number
          expected_amount?: number | null
          expected_currency?: string | null
          expected_on?: string | null
          guide_id?: string | null
          guided_internally?: boolean
          id?: string
          label?: string
          notes?: string | null
          occurred_on?: string
          original_amount?: number | null
          original_currency?: string | null
          received_on?: string | null
          revenue?: number
          source_id?: string | null
          source_type?: string
          updated_at?: string
          vehicle_used?: boolean
        }
        Relationships: []
      }
      partner_members: {
        Row: {
          active: boolean
          created_at: string
          display_name: string
          sort_order: number
          user_id: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          display_name: string
          sort_order?: number
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          display_name?: string
          sort_order?: number
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      partner_settings: {
        Row: {
          apporteur_pct: number
          currency: string
          eur_brl: number
          guide_pct: number
          id: number
          pro_labore: number
          reserve_pct: number
          start_date: string
          tax_confirmed: boolean
          tax_pct: number
          updated_at: string
          updated_by: string | null
          vehicle_fee: number
        }
        ComputedFields: never
        Insert: {
          apporteur_pct?: number
          currency?: string
          eur_brl?: number
          guide_pct?: number
          id?: number
          pro_labore?: number
          reserve_pct?: number
          start_date?: string
          tax_confirmed?: boolean
          tax_pct?: number
          updated_at?: string
          updated_by?: string | null
          vehicle_fee?: number
        }
        Update: {
          apporteur_pct?: number
          currency?: string
          eur_brl?: number
          guide_pct?: number
          id?: number
          pro_labore?: number
          reserve_pct?: number
          start_date?: string
          tax_confirmed?: boolean
          tax_pct?: number
          updated_at?: string
          updated_by?: string | null
          vehicle_fee?: number
        }
        Relationships: []
      }
      partners: {
        Row: {
          address: string | null
          application: Json | null
          category: string | null
          commission_rate: number | null
          contact_name: string | null
          created_at: string
          email: string | null
          google_maps_url: string | null
          id: string
          instagram: string | null
          is_active: boolean
          kind: string
          last_contact_at: string | null
          location: string | null
          name: string
          next_action: string | null
          next_action_at: string | null
          notes: string | null
          phone: string | null
          ref_code: string | null
          source: string
          status: string
          submitted_at: string | null
          terms: string | null
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          application?: Json | null
          category?: string | null
          commission_rate?: number | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          google_maps_url?: string | null
          id?: string
          instagram?: string | null
          is_active?: boolean
          kind?: string
          last_contact_at?: string | null
          location?: string | null
          name: string
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          phone?: string | null
          ref_code?: string | null
          source?: string
          status?: string
          submitted_at?: string | null
          terms?: string | null
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          application?: Json | null
          category?: string | null
          commission_rate?: number | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          google_maps_url?: string | null
          id?: string
          instagram?: string | null
          is_active?: boolean
          kind?: string
          last_contact_at?: string | null
          location?: string | null
          name?: string
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          phone?: string | null
          ref_code?: string | null
          source?: string
          status?: string
          submitted_at?: string | null
          terms?: string | null
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          client_id: string | null
          created_at: string
          currency: string
          event_id: string | null
          id: string
          kind: string
          method: string | null
          notes: string | null
          paid_at: string
          partner_id: string | null
          quote_id: string | null
          reference: string | null
          trip_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          client_id?: string | null
          created_at?: string
          currency?: string
          event_id?: string | null
          id?: string
          kind?: string
          method?: string | null
          notes?: string | null
          paid_at: string
          partner_id?: string | null
          quote_id?: string | null
          reference?: string | null
          trip_id?: string | null
        }
        Update: {
          amount?: number
          client_id?: string | null
          created_at?: string
          currency?: string
          event_id?: string | null
          id?: string
          kind?: string
          method?: string | null
          notes?: string | null
          paid_at?: string
          partner_id?: string | null
          quote_id?: string | null
          reference?: string | null
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      places: {
        Row: {
          created_at: string
          external_ref: string | null
          google_maps_url: string | null
          id: string
          name: string
          neighborhood: string | null
          notes: string | null
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_ref?: string | null
          google_maps_url?: string | null
          id?: string
          name: string
          neighborhood?: string | null
          notes?: string | null
          zone?: string | null
        }
        Update: {
          created_at?: string
          external_ref?: string | null
          google_maps_url?: string | null
          id?: string
          name?: string
          neighborhood?: string | null
          notes?: string | null
          zone?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          is_active: boolean
          last_seen_at: string | null
          short_name: string | null
          status: Database["public"]["Enums"]["account_status"]
          ui_lang: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean
          last_seen_at?: string | null
          short_name?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          ui_lang?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          short_name?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          ui_lang?: string
          updated_at?: string
        }
        Relationships: []
      }
      prospects: {
        Row: {
          activities: string[]
          client_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          estimated_value: number | null
          id: string
          last_contact_at: string | null
          message: string | null
          metadata: NonNullable<Json>
          name: string
          next_action: string | null
          next_action_at: string | null
          notes: string | null
          owner_id: string | null
          party_size: number | null
          phone: string | null
          pipeline_stage: string
          priority: string
          score: number
          source: string
          status: Database["public"]["Enums"]["prospect_status"]
          travel_end: string | null
          travel_start: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activities?: string[]
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          estimated_value?: number | null
          id?: string
          last_contact_at?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          name: string
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          owner_id?: string | null
          party_size?: number | null
          phone?: string | null
          pipeline_stage?: string
          priority?: string
          score?: number
          source?: string
          status?: Database["public"]["Enums"]["prospect_status"]
          travel_end?: string | null
          travel_start?: string | null
          updated_at?: string
        }
        Update: {
          activities?: string[]
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          estimated_value?: number | null
          id?: string
          last_contact_at?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          name?: string
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          owner_id?: string | null
          party_size?: number | null
          phone?: string | null
          pipeline_stage?: string
          priority?: string
          score?: number
          source?: string
          status?: Database["public"]["Enums"]["prospect_status"]
          travel_end?: string | null
          travel_start?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      publications: {
        Row: {
          channel_id: string
          content_id: string
          created_at: string
          error: string | null
          external_ref: string | null
          external_url: string | null
          id: string
          payload: NonNullable<Json>
          published_at: string | null
          published_by: string | null
          scheduled_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          content_id: string
          created_at?: string
          error?: string | null
          external_ref?: string | null
          external_url?: string | null
          id?: string
          payload?: NonNullable<Json>
          published_at?: string | null
          published_by?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          channel_id?: string
          content_id?: string
          created_at?: string
          error?: string | null
          external_ref?: string | null
          external_url?: string | null
          id?: string
          payload?: NonNullable<Json>
          published_at?: string | null
          published_by?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "publications_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publications_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publications_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_outbox: {
        Row: {
          body: string | null
          created_at: string
          error: string | null
          id: number
          sent_at: string | null
          tag: string | null
          title: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          error?: string | null
          id?: never
          sent_at?: string | null
          tag?: string | null
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          error?: string | null
          id?: never
          sent_at?: string | null
          tag?: string | null
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_vapid: {
        Row: {
          created_at: string
          id: number
          private_key: string
          public_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          private_key: string
          public_key: string
        }
        Update: {
          created_at?: string
          id?: number
          private_key?: string
          public_key?: string
        }
        Relationships: []
      }
      quote_lines: {
        Row: {
          amount: number | null
          created_at: string
          currency: string
          details: NonNullable<Json>
          exclusions: string[]
          experience_id: string | null
          icon: string | null
          id: string
          inclusions: string[]
          is_offered: boolean
          is_optional: boolean
          label: string
          position: number
          quantity: number
          quote_id: string
          service_id: string | null
          ticket_offer_id: string | null
          ticket_offer_variant_id: string | null
          trip_activity_id: string | null
          unit: string
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          exclusions?: string[]
          experience_id?: string | null
          icon?: string | null
          id?: string
          inclusions?: string[]
          is_offered?: boolean
          is_optional?: boolean
          label: string
          position?: number
          quantity?: number
          quote_id: string
          service_id?: string | null
          ticket_offer_id?: string | null
          ticket_offer_variant_id?: string | null
          trip_activity_id?: string | null
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          exclusions?: string[]
          experience_id?: string | null
          icon?: string | null
          id?: string
          inclusions?: string[]
          is_offered?: boolean
          is_optional?: boolean
          label?: string
          position?: number
          quantity?: number
          quote_id?: string
          service_id?: string | null
          ticket_offer_id?: string | null
          ticket_offer_variant_id?: string | null
          trip_activity_id?: string | null
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_lines_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_ticket_offer_id_fkey"
            columns: ["ticket_offer_id"]
            isOneToOne: false
            referencedRelation: "ticket_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_ticket_offer_variant_id_fkey"
            columns: ["ticket_offer_variant_id"]
            isOneToOne: false
            referencedRelation: "ticket_offer_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_trip_activity_id_fkey"
            columns: ["trip_activity_id"]
            isOneToOne: false
            referencedRelation: "trip_activities"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_number_sequences: {
        Row: {
          next_number: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          next_number?: number
          updated_at?: string
          year: number
        }
        Update: {
          next_number?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      quotes: {
        Row: {
          accepted_at: string | null
          balance_due_on: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          deposit_pct: number
          description: string | null
          equipment: NonNullable<Json>
          eyebrow: string | null
          followup_anchor_at: string | null
          followup_paused: boolean
          followup_stage: number
          highlights: NonNullable<Json>
          id: string
          items: NonNullable<Json>
          itinerary: NonNullable<Json>
          language: string
          last_contact_at: string | null
          location: string | null
          next_action: string | null
          next_action_at: string | null
          notes: string | null
          number: string | null
          paid_at: string | null
          party_size: number | null
          period_end: string | null
          period_start: string | null
          planning_synced_at: string | null
          project_label: string | null
          prospect_id: string | null
          reference: string
          sent_at: string | null
          status: Database["public"]["Enums"]["quote_status"]
          title: string
          total_amount: number
          trip_id: string | null
          updated_at: string
          valid_until: string | null
          validity_days: number
          version: number
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          balance_due_on?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          deposit_pct?: number
          description?: string | null
          equipment?: NonNullable<Json>
          eyebrow?: string | null
          followup_anchor_at?: string | null
          followup_paused?: boolean
          followup_stage?: number
          highlights?: NonNullable<Json>
          id?: string
          items?: NonNullable<Json>
          itinerary?: NonNullable<Json>
          language?: string
          last_contact_at?: string | null
          location?: string | null
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          number?: string | null
          paid_at?: string | null
          party_size?: number | null
          period_end?: string | null
          period_start?: string | null
          planning_synced_at?: string | null
          project_label?: string | null
          prospect_id?: string | null
          reference: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          title: string
          total_amount?: number
          trip_id?: string | null
          updated_at?: string
          valid_until?: string | null
          validity_days?: number
          version?: number
        }
        Update: {
          accepted_at?: string | null
          balance_due_on?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          deposit_pct?: number
          description?: string | null
          equipment?: NonNullable<Json>
          eyebrow?: string | null
          followup_anchor_at?: string | null
          followup_paused?: boolean
          followup_stage?: number
          highlights?: NonNullable<Json>
          id?: string
          items?: NonNullable<Json>
          itinerary?: NonNullable<Json>
          language?: string
          last_contact_at?: string | null
          location?: string | null
          next_action?: string | null
          next_action_at?: string | null
          notes?: string | null
          number?: string | null
          paid_at?: string | null
          party_size?: number | null
          period_end?: string | null
          period_start?: string | null
          planning_synced_at?: string | null
          project_label?: string | null
          prospect_id?: string | null
          reference?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          title?: string
          total_amount?: number
          trip_id?: string | null
          updated_at?: string
          valid_until?: string | null
          validity_days?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          adresse_exacte: string | null
          categorie: string | null
          consent_media: boolean
          created_at: string | null
          date_souhaitee: string | null
          email: string
          experience: string
          heure: string | null
          id: string
          instagram: string | null
          message: string | null
          montant_paye: number | null
          montant_total: number | null
          nb_voyageurs: number
          nom: string
          notes_internes: string | null
          prenom: string
          quartier_pickup: string | null
          ref: string | null
          statut: string | null
          telephone: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          adresse_exacte?: string | null
          categorie?: string | null
          consent_media?: boolean
          created_at?: string | null
          date_souhaitee?: string | null
          email: string
          experience: string
          heure?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          montant_paye?: number | null
          montant_total?: number | null
          nb_voyageurs?: number
          nom: string
          notes_internes?: string | null
          prenom: string
          quartier_pickup?: string | null
          ref?: string | null
          statut?: string | null
          telephone: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          adresse_exacte?: string | null
          categorie?: string | null
          consent_media?: boolean
          created_at?: string | null
          date_souhaitee?: string | null
          email?: string
          experience?: string
          heure?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          montant_paye?: number | null
          montant_total?: number | null
          nb_voyageurs?: number
          nom?: string
          notes_internes?: string | null
          prenom?: string
          quartier_pickup?: string | null
          ref?: string | null
          statut?: string | null
          telephone?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      reveillon_night_seats: {
        Row: {
          capacity: number
          id: number
          sales_cutoff: string
          sold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          id?: number
          sales_cutoff?: string
          sold?: number
          updated_at?: string
        }
        Update: {
          capacity?: number
          id?: number
          sales_cutoff?: string
          sold?: number
          updated_at?: string
        }
        Relationships: []
      }
      roles: {
        Row: {
          code: string
          created_at: string
          description: string | null
          is_active: boolean
          label: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          is_active?: boolean
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          is_active?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      sales: {
        Row: {
          access_code_id: string | null
          access_code_plain: string | null
          amount_total: number
          channel_id: string | null
          commission_amount: number
          commission_paid_at: string | null
          commission_rate: number
          created_at: string
          currency: string
          customer_email: string | null
          id: string
          stripe_checkout_session_id: string
          stripe_payment_intent_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_code_id?: string | null
          access_code_plain?: string | null
          amount_total?: number
          channel_id?: string | null
          commission_amount?: number
          commission_paid_at?: string | null
          commission_rate?: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          id?: string
          stripe_checkout_session_id: string
          stripe_payment_intent_id?: string | null
        }
        Update: {
          access_code_id?: string | null
          access_code_plain?: string | null
          amount_total?: number
          channel_id?: string | null
          commission_amount?: number
          commission_paid_at?: string | null
          commission_rate?: number
          created_at?: string
          currency?: string
          customer_email?: string | null
          id?: string
          stripe_checkout_session_id?: string
          stripe_payment_intent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_access_code_id_fkey"
            columns: ["access_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "sales_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_channels: {
        Row: {
          active: boolean
          commission_rate: number
          created_at: string
          id: string
          name: string
          slug: string | null
          stripe_payment_link_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          id?: string
          name: string
          slug?: string | null
          stripe_payment_link_id?: string | null
        }
        Update: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          id?: string
          name?: string
          slug?: string | null
          stripe_payment_link_id?: string | null
        }
        Relationships: []
      }
      section_translations: {
        Row: {
          blocks: Json | null
          created_at: string
          id: string
          kicker: string | null
          language: string
          search_text: string | null
          section_id: string
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocks?: Json | null
          created_at?: string
          id?: string
          kicker?: string | null
          language: string
          search_text?: string | null
          section_id: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          blocks?: Json | null
          created_at?: string
          id?: string
          kicker?: string | null
          language?: string
          search_text?: string | null
          section_id?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "section_translations_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      sections: {
        Row: {
          blocks: NonNullable<Json>
          chapter_slug: string
          created_at: string
          id: string
          kicker: string | null
          position: number
          search_text: string | null
          slug: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          chapter_slug: string
          created_at?: string
          id?: string
          kicker?: string | null
          position: number
          search_text?: string | null
          slug: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          blocks?: NonNullable<Json>
          chapter_slug?: string
          created_at?: string
          id?: string
          kicker?: string | null
          position?: number
          search_text?: string | null
          slug?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_chapter_slug_fkey"
            columns: ["chapter_slug"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["slug"]
          },
        ]
      }
      services: {
        Row: {
          bookable: boolean
          category: string | null
          commission_basis: string
          commission_pct: number
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          famille: string | null
          fixed_cost: number | null
          group_slug: string | null
          id: string
          is_active: boolean
          is_published: boolean
          metadata: NonNullable<Json>
          partner_id: string | null
          price_from: number | null
          price_label: string | null
          price_model: string
          requires_driver: boolean
          slug: string | null
          supplier_cost: number | null
          supplier_net: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bookable?: boolean
          category?: string | null
          commission_basis?: string
          commission_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          famille?: string | null
          fixed_cost?: number | null
          group_slug?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          partner_id?: string | null
          price_from?: number | null
          price_label?: string | null
          price_model?: string
          requires_driver?: boolean
          slug?: string | null
          supplier_cost?: number | null
          supplier_net?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          bookable?: boolean
          category?: string | null
          commission_basis?: string
          commission_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          famille?: string | null
          fixed_cost?: number | null
          group_slug?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          partner_id?: string | null
          price_from?: number | null
          price_label?: string | null
          price_model?: string
          requires_driver?: boolean
          slug?: string | null
          supplier_cost?: number | null
          supplier_net?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_booking_assignments: {
        Row: {
          assignee_id: string | null
          booking_id: string
          checkin_status: string | null
          item_index: number
          partner_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          booking_id: string
          checkin_status?: string | null
          item_index: number
          partner_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assignee_id?: string | null
          booking_id?: string
          checkin_status?: string | null
          item_index?: number
          partner_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_booking_assignments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_booking_assignments_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_directory: {
        Row: {
          avatar_url: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          reason?: string | null
        }
        Relationships: []
      }
      team_briefs: {
        Row: {
          content: string
          created_at: string | null
          day: string
          person: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          day: string
          person: string
          sent_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          day?: string
          person?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      team_requests: {
        Row: {
          answer: string | null
          created_at: string
          details: string | null
          event_id: string | null
          handled_at: string | null
          id: string
          needed_by: string | null
          pole: string | null
          requested_by: string
          requester_name: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          created_at?: string
          details?: string | null
          event_id?: string | null
          handled_at?: string | null
          id?: string
          needed_by?: string | null
          pole?: string | null
          requested_by: string
          requester_name?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          answer?: string | null
          created_at?: string
          details?: string | null
          event_id?: string | null
          handled_at?: string | null
          id?: string
          needed_by?: string | null
          pole?: string | null
          requested_by?: string
          requester_name?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_requests_pole_fkey"
            columns: ["pole"]
            isOneToOne: false
            referencedRelation: "content_poles"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "team_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_offer_variants: {
        Row: {
          capacity: number | null
          created_at: string
          currency: string
          id: string
          is_active: boolean
          label: string
          prestation_fee: number | null
          public_price: number | null
          sort_order: number
          supplier_cost: number | null
          ticket_offer_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          label: string
          prestation_fee?: number | null
          public_price?: number | null
          sort_order?: number
          supplier_cost?: number | null
          ticket_offer_id: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          currency?: string
          id?: string
          is_active?: boolean
          label?: string
          prestation_fee?: number | null
          public_price?: number | null
          sort_order?: number
          supplier_cost?: number | null
          ticket_offer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_offer_variants_ticket_offer_id_fkey"
            columns: ["ticket_offer_id"]
            isOneToOne: false
            referencedRelation: "ticket_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_offers: {
        Row: {
          category: string | null
          commission_basis: string
          commission_pct: number
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          description_de: string | null
          description_en: string | null
          description_es: string | null
          description_it: string | null
          description_pt: string | null
          description_ru: string | null
          event_date: string | null
          event_time: string | null
          fixed_cost: number | null
          id: string
          is_active: boolean
          is_published: boolean
          metadata: NonNullable<Json>
          notes: string | null
          photo_ratio: string
          photo_url: string | null
          pricing_model: string
          public_price: number | null
          slug: string | null
          supplier_cost: number | null
          supplier_net: number | null
          title: string
          title_de: string | null
          title_en: string | null
          title_es: string | null
          title_it: string | null
          title_pt: string | null
          title_ru: string | null
          updated_at: string
          venue: string | null
          venue_de: string | null
          venue_en: string | null
          venue_es: string | null
          venue_it: string | null
          venue_pt: string | null
          venue_ru: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          commission_basis?: string
          commission_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          description_de?: string | null
          description_en?: string | null
          description_es?: string | null
          description_it?: string | null
          description_pt?: string | null
          description_ru?: string | null
          event_date?: string | null
          event_time?: string | null
          fixed_cost?: number | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          notes?: string | null
          photo_ratio?: string
          photo_url?: string | null
          pricing_model?: string
          public_price?: number | null
          slug?: string | null
          supplier_cost?: number | null
          supplier_net?: number | null
          title: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_it?: string | null
          title_pt?: string | null
          title_ru?: string | null
          updated_at?: string
          venue?: string | null
          venue_de?: string | null
          venue_en?: string | null
          venue_es?: string | null
          venue_it?: string | null
          venue_pt?: string | null
          venue_ru?: string | null
        }
        Update: {
          category?: string | null
          commission_basis?: string
          commission_pct?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          description_de?: string | null
          description_en?: string | null
          description_es?: string | null
          description_it?: string | null
          description_pt?: string | null
          description_ru?: string | null
          event_date?: string | null
          event_time?: string | null
          fixed_cost?: number | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          notes?: string | null
          photo_ratio?: string
          photo_url?: string | null
          pricing_model?: string
          public_price?: number | null
          slug?: string | null
          supplier_cost?: number | null
          supplier_net?: number | null
          title?: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_it?: string | null
          title_pt?: string | null
          title_ru?: string | null
          updated_at?: string
          venue?: string | null
          venue_de?: string | null
          venue_en?: string | null
          venue_es?: string | null
          venue_it?: string | null
          venue_pt?: string | null
          venue_ru?: string | null
        }
        Relationships: []
      }
      ticket_sales: {
        Row: {
          channel: string
          currency: string | null
          event_id: string
          external_id: string
          lot: string | null
          order_id: string | null
          price: number | null
          promo_code: string | null
          raw: Json | null
          sold_at: string | null
          status: string | null
          synced_at: string
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          currency?: string | null
          event_id: string
          external_id: string
          lot?: string | null
          order_id?: string | null
          price?: number | null
          promo_code?: string | null
          raw?: Json | null
          sold_at?: string | null
          status?: string | null
          synced_at?: string
          utm_source?: string | null
        }
        Update: {
          channel?: string
          currency?: string | null
          event_id?: string
          external_id?: string
          lot?: string | null
          order_id?: string | null
          price?: number | null
          promo_code?: string | null
          raw?: Json | null
          sold_at?: string | null
          status?: string | null
          synced_at?: string
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_sync_requests: {
        Row: {
          channel: string
          created_at: string
          error: string | null
          event_id: string
          id: number
          kind: string
          processed_at: string | null
          request_id: number
          status_code: number | null
          ticketing_process: undefined | null
        }
        ComputedFields: "ticketing_process"
        Insert: {
          channel: string
          created_at?: string
          error?: string | null
          event_id: string
          id?: number
          kind: string
          processed_at?: string | null
          request_id: number
          status_code?: number | null
        }
        Update: {
          channel?: string
          created_at?: string
          error?: string | null
          event_id?: string
          id?: number
          kind?: string
          processed_at?: string | null
          request_id?: number
          status_code?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_sync_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sync_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_accommodations: {
        Row: {
          address: string | null
          created_at: string
          end_date: string | null
          id: string
          name: string
          neighborhood: string | null
          notes: string | null
          position: number
          start_date: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          neighborhood?: string | null
          notes?: string | null
          position?: number
          start_date?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          neighborhood?: string | null
          notes?: string | null
          position?: number
          start_date?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_accommodations_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_activities: {
        Row: {
          activity_type: string
          assignee_id: string | null
          category: string | null
          client_informed_at: string | null
          commission_amount: number
          completed_at: string | null
          created_at: string
          created_by: string | null
          currency: string
          day: string | null
          display_time: string | null
          experience_id: string | null
          id: string
          is_offered: boolean
          kind: string
          margin_amount: number
          metadata: NonNullable<Json>
          notes: string | null
          partner_id: string | null
          partner_reference: string | null
          quantity: number
          quote_line_id: string | null
          replaced_activity_id: string | null
          sale_price: number
          scheduled_end: string | null
          scheduled_start: string | null
          service_id: string | null
          slot: string | null
          slot_span: number
          status: string
          supplier_cost: number
          ticket_offer_id: string | null
          title: string
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_type?: string
          assignee_id?: string | null
          category?: string | null
          client_informed_at?: string | null
          commission_amount?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          day?: string | null
          display_time?: string | null
          experience_id?: string | null
          id?: string
          is_offered?: boolean
          kind?: string
          margin_amount?: number
          metadata?: NonNullable<Json>
          notes?: string | null
          partner_id?: string | null
          partner_reference?: string | null
          quantity?: number
          quote_line_id?: string | null
          replaced_activity_id?: string | null
          sale_price?: number
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_id?: string | null
          slot?: string | null
          slot_span?: number
          status?: string
          supplier_cost?: number
          ticket_offer_id?: string | null
          title: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          activity_type?: string
          assignee_id?: string | null
          category?: string | null
          client_informed_at?: string | null
          commission_amount?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          day?: string | null
          display_time?: string | null
          experience_id?: string | null
          id?: string
          is_offered?: boolean
          kind?: string
          margin_amount?: number
          metadata?: NonNullable<Json>
          notes?: string | null
          partner_id?: string | null
          partner_reference?: string | null
          quantity?: number
          quote_line_id?: string | null
          replaced_activity_id?: string | null
          sale_price?: number
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_id?: string | null
          slot?: string | null
          slot_span?: number
          status?: string
          supplier_cost?: number
          ticket_offer_id?: string | null
          title?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_quote_line_id_fkey"
            columns: ["quote_line_id"]
            isOneToOne: false
            referencedRelation: "quote_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_ticket_offer_id_fkey"
            columns: ["ticket_offer_id"]
            isOneToOne: false
            referencedRelation: "ticket_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_activities_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_client_logistics: {
        Row: {
          accommodation_address: string | null
          accommodation_name: string | null
          arrival_at: string | null
          arrival_flight_number: string | null
          created_at: string
          departure_at: string | null
          departure_flight_number: string | null
          id: string
          notes: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accommodation_address?: string | null
          accommodation_name?: string | null
          arrival_at?: string | null
          arrival_flight_number?: string | null
          created_at?: string
          departure_at?: string | null
          departure_flight_number?: string | null
          id?: string
          notes?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          accommodation_address?: string | null
          accommodation_name?: string | null
          arrival_at?: string | null
          arrival_flight_number?: string | null
          created_at?: string
          departure_at?: string | null
          departure_flight_number?: string | null
          id?: string
          notes?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_client_logistics_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: true
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_logistics: {
        Row: {
          arrival_airport: string | null
          arrival_date: string | null
          arrival_flight: string | null
          arrival_time: string | null
          departure_airport: string | null
          departure_date: string | null
          departure_flight: string | null
          departure_time: string | null
          sim_discount: boolean
          sim_operator: string | null
          sim_plan: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_airport?: string | null
          arrival_date?: string | null
          arrival_flight?: string | null
          arrival_time?: string | null
          departure_airport?: string | null
          departure_date?: string | null
          departure_flight?: string | null
          departure_time?: string | null
          sim_discount?: boolean
          sim_operator?: string | null
          sim_plan?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          arrival_airport?: string | null
          arrival_date?: string | null
          arrival_flight?: string | null
          arrival_time?: string | null
          departure_airport?: string | null
          departure_date?: string | null
          departure_flight?: string | null
          departure_time?: string | null
          sim_discount?: boolean
          sim_operator?: string | null
          sim_plan?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_logistics_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: true
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_number_sequences: {
        Row: {
          next_number: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          next_number?: number
          updated_at?: string
          year: number
        }
        Update: {
          next_number?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      trip_settings: {
        Row: {
          id: number
          trip_creation_mode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          trip_creation_mode?: string
          updated_at?: string
        }
        Update: {
          id?: number
          trip_creation_mode?: string
          updated_at?: string
        }
        Relationships: []
      }
      trip_transfers: {
        Row: {
          created_at: string
          id: string
          included: boolean
          notes: string | null
          position: number
          provider: string | null
          route: string
          transfer_date: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          included?: boolean
          notes?: string | null
          position?: number
          provider?: string | null
          route: string
          transfer_date?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          included?: boolean
          notes?: string | null
          position?: number
          provider?: string | null
          route?: string
          transfer_date?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_transfers_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_travelers: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          role: string
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          role?: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          role?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_travelers_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          end_date: string | null
          guide_id: string | null
          hotels: NonNullable<Json>
          id: string
          itinerary: NonNullable<Json>
          margin_amount: number
          metadata: NonNullable<Json>
          notes: string | null
          notes_internal: string | null
          party_size: number | null
          payments: NonNullable<Json>
          quote_id: string | null
          quoted_amount: number
          reference: string
          source: string
          source_prospect_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["trip_status"]
          supplier_cost: number
          title: string
          transport: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          end_date?: string | null
          guide_id?: string | null
          hotels?: NonNullable<Json>
          id?: string
          itinerary?: NonNullable<Json>
          margin_amount?: number
          metadata?: NonNullable<Json>
          notes?: string | null
          notes_internal?: string | null
          party_size?: number | null
          payments?: NonNullable<Json>
          quote_id?: string | null
          quoted_amount?: number
          reference: string
          source?: string
          source_prospect_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          supplier_cost?: number
          title: string
          transport?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          end_date?: string | null
          guide_id?: string | null
          hotels?: NonNullable<Json>
          id?: string
          itinerary?: NonNullable<Json>
          margin_amount?: number
          metadata?: NonNullable<Json>
          notes?: string | null
          notes_internal?: string | null
          party_size?: number | null
          payments?: NonNullable<Json>
          quote_id?: string | null
          quoted_amount?: number
          reference?: string
          source?: string
          source_prospect_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          supplier_cost?: number
          title?: string
          transport?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trips_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trips_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trips_source_prospect_id_fkey"
            columns: ["source_prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      trouver_jeitinho: {
        Row: {
          budget: string | null
          consent_media: boolean
          created_at: string | null
          duree: string | null
          email: string
          extras: Json | null
          id: string
          instagram: string | null
          interets: string[] | null
          nb_voyageurs: string | null
          notes_internes: string | null
          prenom: string
          programme_genere: string | null
          ref: string | null
          statut: string | null
          telephone: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: string | null
          consent_media?: boolean
          created_at?: string | null
          duree?: string | null
          email: string
          extras?: Json | null
          id?: string
          instagram?: string | null
          interets?: string[] | null
          nb_voyageurs?: string | null
          notes_internes?: string | null
          prenom: string
          programme_genere?: string | null
          ref?: string | null
          statut?: string | null
          telephone: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          budget?: string | null
          consent_media?: boolean
          created_at?: string | null
          duree?: string | null
          email?: string
          extras?: Json | null
          id?: string
          instagram?: string | null
          interets?: string[] | null
          nb_voyageurs?: string | null
          notes_internes?: string | null
          prenom?: string
          programme_genere?: string | null
          ref?: string | null
          statut?: string | null
          telephone?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      user_poles: {
        Row: {
          created_at: string
          pole: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pole: string
          user_id: string
        }
        Update: {
          created_at?: string
          pole?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_poles_pole_fkey"
            columns: ["pole"]
            isOneToOne: false
            referencedRelation: "content_poles"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "user_poles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      whatsapp_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          done_token: string
          error: string | null
          id: string
          includes_manual_link: boolean
          notified_at: string | null
          photo_credit: string | null
          photo_source: string
          photo_url: string | null
          rejected_at: string | null
          rejection_reason: string | null
          scheduled_at: string
          section_id: string | null
          sent_at: string | null
          slot: string
          source_url: string | null
          status: string
          updated_at: string
          week_id: string | null
          zapi_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          content: string
          created_at?: string
          done_token?: string
          error?: string | null
          id?: string
          includes_manual_link?: boolean
          notified_at?: string | null
          photo_credit?: string | null
          photo_source?: string
          photo_url?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          scheduled_at: string
          section_id?: string | null
          sent_at?: string | null
          slot: string
          source_url?: string | null
          status?: string
          updated_at?: string
          week_id?: string | null
          zapi_message_id?: string | null
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          done_token?: string
          error?: string | null
          id?: string
          includes_manual_link?: boolean
          notified_at?: string | null
          photo_credit?: string | null
          photo_source?: string
          photo_url?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          scheduled_at?: string
          section_id?: string | null
          sent_at?: string | null
          slot?: string
          source_url?: string | null
          status?: string
          updated_at?: string
          week_id?: string | null
          zapi_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_posts_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_posts_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_settings: {
        Row: {
          admin_phone: string | null
          auto_validate: boolean
          daily_post_cap: number
          group_id: string | null
          id: number
          launch_date: string | null
          manual_url: string
          max_manual_links_per_week: number
          sender_phone: string | null
          test_group_id: string | null
          updated_at: string
          use_test_group: boolean
          validation_token: string
          validation_url: string | null
          zapi_instance_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_phone?: string | null
          auto_validate?: boolean
          daily_post_cap?: number
          group_id?: string | null
          id?: number
          launch_date?: string | null
          manual_url?: string
          max_manual_links_per_week?: number
          sender_phone?: string | null
          test_group_id?: string | null
          updated_at?: string
          use_test_group?: boolean
          validation_token?: string
          validation_url?: string | null
          zapi_instance_id?: string | null
        }
        Update: {
          admin_phone?: string | null
          auto_validate?: boolean
          daily_post_cap?: number
          group_id?: string | null
          id?: number
          launch_date?: string | null
          manual_url?: string
          max_manual_links_per_week?: number
          sender_phone?: string | null
          test_group_id?: string | null
          updated_at?: string
          use_test_group?: boolean
          validation_token?: string
          validation_url?: string | null
          zapi_instance_id?: string | null
        }
        Relationships: []
      }
      whatsapp_weeks: {
        Row: {
          answer_raw: string | null
          created_at: string
          id: string
          questions: string | null
          status: string
          suggestions: Json | null
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          answer_raw?: string | null
          created_at?: string
          id?: string
          questions?: string | null
          status?: string
          suggestions?: Json | null
          updated_at?: string
          week_start: string
        }
        Update: {
          answer_raw?: string | null
          created_at?: string
          id?: string
          questions?: string | null
          status?: string
          suggestions?: Json | null
          updated_at?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      cm_agent_notes: {
        Row: {
          agent: string | null
          created_at: string | null
          id: string | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          agent?: string | null
          created_at?: string | null
          id?: string | null
          summary?: string | null
        }
        Update: {
          agent?: string | null
          created_at?: string | null
          id?: string | null
          summary?: string | null
        }
        Relationships: []
      }
      cm_event_sales_daily: {
        Row: {
          channel: string | null
          day: string | null
          event_id: string | null
          tickets: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ticket_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      cm_event_tracking: {
        Row: {
          event_id: string | null
          label: string | null
          last_sale: string | null
          tickets: number | null
          url: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      cm_events: {
        Row: {
          capacity: number | null
          currency: string | null
          door_price: number | null
          edition: string | null
          ends_at: string | null
          id: string | null
          name: string | null
          neighborhood: string | null
          presale_target: number | null
          starts_at: string | null
          status: string | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          currency?: string | null
          door_price?: number | null
          edition?: string | null
          ends_at?: string | null
          id?: string | null
          name?: string | null
          neighborhood?: string | null
          presale_target?: number | null
          starts_at?: string | null
          status?: string | null
          venue?: string | null
        }
        Update: {
          capacity?: number | null
          currency?: string | null
          door_price?: number | null
          edition?: string | null
          ends_at?: string | null
          id?: string | null
          name?: string | null
          neighborhood?: string | null
          presale_target?: number | null
          starts_at?: string | null
          status?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      demandes_unifiees: {
        Row: {
          email: string | null
          id: string | null
          lien: string | null
          message: string | null
          nom: string | null
          received_at: string | null
          source: string | null
          statut: string | null
          telephone: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      event_tracking_stats: {
        Row: {
          event_id: string | null
          label: string | null
          last_sale: string | null
          partner_id: string | null
          tickets: number | null
          url: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "cm_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tracking_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tracking_links_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      v_task_recipients: {
        Row: {
          client_id: string | null
          email: string | null
          instagram: string | null
          phone: string | null
          prospect_id: string | null
          recipient_name: string | null
          recipient_type: string | null
          task_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _dispatch_items: {
        Args: { p_from: string; p_to: string }
        Returns: {
          assignee_id: string
          checkin: string
          client_name: string
          client_phone: string
          confirmed: boolean
          day: string
          done: boolean
          item_index: number
          language: string
          meeting_point: string
          notes: string
          partner_id: string
          pax: number
          ref: string
          sort_at: string
          source: string
          source_id: string
          time_label: string
          title: string
          trip_id: string
        }[]
      }
      ask_rafael: {
        Args: {
          p_details?: string
          p_event_id?: string
          p_needed_by?: string
          p_subject: string
        }
        Returns: string
      }
      audience_breakdown: {
        Args: Record<PropertyKey, never>
        Returns: {
          dimension: string
          n: number
          value: string
        }[]
      }
      blog_topic_choose: { Args: { p_token: string }; Returns: string }
      can_edit_content: { Args: { _user_id: string }; Returns: boolean }
      can_manage: { Args: { _user_id: string }; Returns: boolean }
      can_operate: { Args: { _user_id: string }; Returns: boolean }
      can_review_content: { Args: { _user_id: string }; Returns: boolean }
      capture_public_lead: { Args: { p_payload: Json }; Returns: string }
      cm_brief_text: {
        Args: { _day: string; _user_id: string }
        Returns: string
      }
      cm_channels: { Args: { _user_id: string }; Returns: string[] }
      cm_has_pole: {
        Args: { _pole: string; _user_id: string }
        Returns: boolean
      }
      cm_people_for_channel: {
        Args: { _channel: string }
        Returns: {
          person: string
          user_id: string
        }[]
      }
      convert_accepted_quote_to_trip: {
        Args: { p_quote_id: string }
        Returns: string
      }
      convert_prospect_to_client: {
        Args: { p_prospect_id: string }
        Returns: string
      }
      convert_quote_to_invoice: {
        Args: { p_quote_id: string }
        Returns: string
      }
      crm_generate_payment_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      crm_generate_quote_followups: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      crm_generate_trip_messages: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      current_client_id: { Args: Record<PropertyKey, never>; Returns: string }
      dispatch_assign: {
        Args: {
          p_assignee: string
          p_id: string
          p_index: number
          p_partner: string
          p_set_assignee?: boolean
          p_set_partner?: boolean
          p_source: string
        }
        Returns: undefined
      }
      dispatch_checkin: {
        Args: {
          p_id: string
          p_index: number
          p_source: string
          p_status: string
        }
        Returns: undefined
      }
      dispatch_list: {
        Args: { p_from: string; p_to: string }
        Returns: {
          assignee_id: string
          checkin: string
          client_name: string
          client_phone: string
          confirmed: boolean
          day: string
          done: boolean
          item_index: number
          language: string
          meeting_point: string
          notes: string
          partner_id: string
          pax: number
          ref: string
          sort_at: string
          source: string
          source_id: string
          time_label: string
          title: string
          trip_id: string
        }[]
      }
      dispatch_set_time: {
        Args: {
          p_day: string
          p_id: string
          p_index: number
          p_source: string
          p_time: string
        }
        Returns: undefined
      }
      dispatch_team: {
        Args: Record<PropertyKey, never>
        Returns: {
          name: string
          roles: string[]
          user_id: string
          whatsapp: string
        }[]
      }
      editorial_item_done: { Args: { p_token: string }; Returns: string }
      ensure_tracking_links: { Args: { p_event: string }; Returns: number }
      get_current_hub_user: { Args: Record<PropertyKey, never>; Returns: Json }
      get_hub_user_by_auth_uid: { Args: { _user_id: string }; Returns: Json }
      guide_planning_text: {
        Args: { _day: string; _user_id: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      ig_daily_report: { Args: Record<PropertyKey, never>; Returns: undefined }
      ig_ingest: { Args: { p_account: string; p_items: Json }; Returns: Json }
      ig_kind: {
        Args: { p_media_type: string; p_product: string }
        Returns: string
      }
      ig_match: { Args: { p_media_id: string }; Returns: string }
      ig_words: { Args: { t: string }; Returns: string[] }
      import_quote_into_trip: {
        Args: { p_quote_id: string; p_trip_id: string }
        Returns: number
      }
      is_account_active: { Args: { _user_id: string }; Returns: boolean }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_associe: { Args: { _user_id: string }; Returns: boolean }
      is_cm: { Args: { _user_id: string }; Returns: boolean }
      lead_dates_from_payload: {
        Args: { p_raw: Json }
        Returns: Record<string, unknown>
      }
      lili_brief_text: {
        Args: { d?: string; with_kits?: boolean }
        Returns: string
      }
      link_my_client_account: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      morning_brief_text: { Args: Record<PropertyKey, never>; Returns: string }
      my_guide_trips: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_first_name: string
          end_date: string
          id: string
          itinerary: Json
          notes: string
          party_size: number
          reference: string
          start_date: string
          status: string
          title: string
        }[]
      }
      my_short_name: { Args: Record<PropertyKey, never>; Returns: string }
      next_invoice_number: { Args: Record<PropertyKey, never>; Returns: string }
      next_quote_display_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      next_quote_number: { Args: Record<PropertyKey, never>; Returns: string }
      next_trip_reference: { Args: { p_year?: number }; Returns: string }
      notify_push: {
        Args: {
          p_body: string
          p_tag?: string
          p_title: string
          p_url: string
          p_users: string[]
        }
        Returns: undefined
      }
      notify_rafael: { Args: { msg: string }; Returns: number }
      notify_whatsapp: {
        Args: { msg: string; person: string }
        Returns: number
      }
      ota_guide_draft: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["ota_bookings"]["Row"],
            Database["public"]["Tables"]["ota_bookings"]["ComputedFields"]
          >
        }
        Returns: string
      }
      partner_ledger_import_month: {
        Args: { p_month: string }
        Returns: number
      }
      partner_ledger_start: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      person_key: { Args: { _user_id: string }; Returns: string }
      ping_confirmation_flush: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      public_form_guard: {
        Args: { p_email: string; p_form: string; p_phone: string }
        Returns: string
      }
      push_editorial_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      push_next_whatsapp_post: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      push_operators: { Args: Record<PropertyKey, never>; Returns: string[] }
      push_public_key: { Args: Record<PropertyKey, never>; Returns: string }
      push_tr: { Args: { p_lang: string; p_text: string }; Returns: string }
      push_unanswered_leads: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      push_wake: { Args: Record<PropertyKey, never>; Returns: undefined }
      quote_followup_draft: {
        Args: {
          amount: number
          client_name: string
          currency: string
          period_start: string
          quote_number: string
          stage: number
          title: string
        }
        Returns: string
      }
      quote_refresh_paid_status: {
        Args: { p_quote_id: string }
        Returns: undefined
      }
      quotes_expire_and_warn: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      release_reveillon_seats: { Args: { p_qty: number }; Returns: undefined }
      reserve_reveillon_seats: { Args: { p_qty: number }; Returns: boolean }
      reveillon_seats_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          capacity: number
          remaining: number
          sales_cutoff: string
          sales_open: boolean
          sold: number
        }[]
      }
      safe_date: { Args: { p: string }; Returns: string }
      sell_ticket_quote: {
        Args: {
          p_client: string
          p_language?: string
          p_offer: string
          p_qty: number
          p_variant: string
        }
        Returns: string
      }
      send_cm_briefs: { Args: Record<PropertyKey, never>; Returns: string }
      send_daily_brief: { Args: Record<PropertyKey, never>; Returns: string }
      send_guide_plannings: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      send_lili_brief: { Args: Record<PropertyKey, never>; Returns: string }
      set_sale_commission_paid: {
        Args: { p_paid: boolean; p_sale_id: string }
        Returns: string
      }
      slugify: { Args: { t: string }; Returns: string }
      submit_partner_application: { Args: { p: Json }; Returns: string }
      ticketing_eur_brl: { Args: Record<PropertyKey, never>; Returns: number }
      ticketing_fire: {
        Args: {
          p_channel: string
          p_event: string
          p_kind: string
          p_url: string
        }
        Returns: undefined
      }
      ticketing_process: {
        Args: {
          r: Omit<
            Database["public"]["Tables"]["ticket_sync_requests"]["Row"],
            Database["public"]["Tables"]["ticket_sync_requests"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      ticketing_snapshot: { Args: { p_event: string }; Returns: undefined }
      ticketing_sync: { Args: Record<PropertyKey, never>; Returns: undefined }
      trip_client_language: { Args: { p_quote_id: string }; Returns: string }
      trips_auto_status: { Args: Record<PropertyKey, never>; Returns: number }
      unpublish_past_ticket_offers: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      upsert_my_client_account: {
        Args: { p_first_name: string; p_phone: string }
        Returns: string
      }
      urlencode: { Args: { t: string }; Returns: string }
      whatsapp_apply_action: {
        Args: {
          p_action: string
          p_date?: string
          p_post?: string
          p_reason?: string
          p_token: string
        }
        Returns: string
      }
      whatsapp_insert_day_plan: {
        Args: { p_raw: string; p_section_id?: string }
        Returns: Json
      }
      whatsapp_mark_result: {
        Args: {
          p_error?: string
          p_http_status: number
          p_id: string
          p_message_id?: string
        }
        Returns: string
      }
      whatsapp_next_due_post: { Args: { p_meteo?: string }; Returns: Json }
      whatsapp_post_done: { Args: { p_token: string }; Returns: string }
      whatsapp_research_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      whatsapp_save_day_plan: {
        Args: { p_raw: string; p_section_id?: string }
        Returns: Json
      }
      whatsapp_validation_deadline: {
        Args: { p_scheduled_at: string }
        Returns: string
      }
    }
    Enums: {
      account_status: "pending_validation" | "active" | "rejected"
      app_role:
        | "admin"
        | "manager"
        | "redacteur"
        | "guide"
        | "prestataire"
        | "redacteur_chef"
        | "auteur"
        | "community_manager"
        | "associe"
      lead_status:
        | "new"
        | "contacted"
        | "qualified"
        | "converted"
        | "lost"
        | "spam"
      prospect_status:
        | "new"
        | "contacted"
        | "quoted"
        | "negotiating"
        | "won"
        | "lost"
      quote_status:
        | "draft"
        | "sent"
        | "accepted"
        | "refused"
        | "paid"
        | "ready"
        | "expired"
      trip_status:
        | "draft"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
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
      account_status: ["pending_validation", "active", "rejected"],
      app_role: [
        "admin",
        "manager",
        "redacteur",
        "guide",
        "prestataire",
        "redacteur_chef",
        "auteur",
        "community_manager",
        "associe",
      ],
      lead_status: [
        "new",
        "contacted",
        "qualified",
        "converted",
        "lost",
        "spam",
      ],
      prospect_status: [
        "new",
        "contacted",
        "quoted",
        "negotiating",
        "won",
        "lost",
      ],
      quote_status: [
        "draft",
        "sent",
        "accepted",
        "refused",
        "paid",
        "ready",
        "expired",
      ],
      trip_status: [
        "draft",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
      ],
    },
  },
} as const
