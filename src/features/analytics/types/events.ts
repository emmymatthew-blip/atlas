export type AnalyticsEventName =
  | "signup_completed"
  | "login_completed"
  | "onboarding_completed"
  | "discovery_created"
  | "discovery_viewed"
  | "discovery_saved"
  | "discovery_shared"
  | "business_created"
  | "business_viewed"
  | "whatsapp_clicked"
  | "search_started"
  | "search_completed"
  | "search_no_results"
  | "feed_opened"
  | "follow_created"
  | "collection_created"
  | "report_submitted"
  | "ai_search_used"
  | "ai_recommendation_clicked"
  | "assistant_used"
  | "recommendation_success"
  | "ai_business_tool_used"
  | "creator_created"
  | "creator_discovery_created"
  | "creator_followed"
  | "creator_discovery_saved"
  | "creator_profile_viewed"
  | "business_dashboard_viewed"
  | "promotion_created"
  | "campaign_started"
  | "business_lead_generated"
  | "analytics_viewed"
  | "job_viewed"
  | "job_contact_clicked"
  | "property_viewed"
  | "property_contact_clicked"
  | "application_interest"
  | "app_opened"
  | "location_permission_granted"
  | "location_changed"
  | "feed_loaded"
  | "push_opened"
  | "device_registered"
  | "pwa_installed"
  | "subscription_started"
  | "subscription_cancelled"
  | "promotion_clicked"
  | "business_upgrade_viewed"
  | "quote_started"
  | "quote_submitted"
  | "quote_sent"
  | "quote_accepted"
  | "quote_request_started"
  | "quote_request_submitted"
  | "quote_viewed"
  | "quote_declined"
  | "service_created"
  | "service_pricing_selected"
  | "quote_enabled_service_created"
  | "service_quote_clicked"
  | "service_detail_view"
  | "quote_cta_clicked"
  | "save_service"
  | "share_service"
  | "provider_profile_opened"
  | "similar_service_clicked"
  | "activity_viewed"
  | "saved_opened"
  | "quote_opened"
  | "business_update_opened"
  | "alert_opened"
  | "collection_opened"
  | "geo_current_location_used"
  | "geo_manual_search"
  | "geo_recent_selected"
  | "geo_saved_selected"
  | "geo_autocomplete_clicked"
  | "geo_permission_denied"
  | "geo_permission_granted"
  | "geo_nearby_search"
  | "geo_empty_results"
  | "geo_offline_mode";

/** Properties allowed for tracking — avoid emails, phones, free-text PII. */
export type AnalyticsProperties = {
  discovery_id?: string;
  business_id?: string;
  category_id?: string;
  quote_id?: string;
  quote_request_id?: string;
  amount?: number;
  pricing_type?: string;
  quote_enabled?: boolean;
  related_discovery_id?: string;
  location_id?: string;
  query_length?: number;
  result_count?: number;
  discovery_type?: string;
  source?: string;
  [key: string]: string | number | boolean | null | undefined;
};

export type PlatformMetrics = {
  users: {
    total: number;
    active7d: number;
  };
  content: {
    discoveriesCreated: number;
    discoveryViews: number;
  };
  business: {
    accounts: number;
    whatsappContacts: number;
  };
  engagement: {
    saves: number;
    shares: number;
    follows: number;
  };
};
