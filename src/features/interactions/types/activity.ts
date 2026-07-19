export type ActivityTab =
  | "all"
  | "following"
  | "saved"
  | "quotes"
  | "alerts";

export type ActivityKind =
  | "saved_item"
  | "business_update"
  | "new_service"
  | "new_product"
  | "new_event"
  | "new_deal"
  | "new_job"
  | "new_property"
  | "price_drop"
  | "quote_received"
  | "quote_accepted"
  | "quote_declined"
  | "quote_reply"
  | "quote_expiring"
  | "quote_request"
  | "deal_ending"
  | "event_reminder"
  | "system_alert"
  | "business_verification"
  | "follow_activity"
  | "generic_alert";

export type ActivityPriority = "normal" | "high";

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  /** Provider / business / category line */
  subtitle: string | null;
  body: string | null;
  createdAt: string;
  href: string;
  thumbnailUrl: string | null;
  priority: ActivityPriority;
  /** Optional badge label e.g. Custom Quote */
  badge: string | null;
  /** Source entity ids for analytics */
  discoveryId?: string | null;
  businessId?: string | null;
  quoteRequestId?: string | null;
  notificationId?: string | null;
};

export type ActivityTimelineGroupId =
  | "today"
  | "yesterday"
  | "this_week"
  | "earlier";

export type ActivityTimelineGroup = {
  id: ActivityTimelineGroupId;
  label: string;
  items: ActivityItem[];
};

export type ActivityFeedResponse = {
  items: ActivityItem[];
  hasMore: boolean;
  nextCursor: string | null;
  unreadAlerts: number;
  collectionsPreview: Array<{
    id: string;
    name: string;
    itemCount: number;
    coverUrl: string | null;
  }>;
};
