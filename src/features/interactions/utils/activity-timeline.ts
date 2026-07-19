import type {
  ActivityItem,
  ActivityKind,
  ActivityTimelineGroup,
  ActivityTimelineGroupId,
} from "@/features/interactions/types/activity";

const MS_DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function relativeTimestamp(iso: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function timelineGroupIdFor(
  iso: string,
  now = new Date(),
): ActivityTimelineGroupId {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "earlier";

  const today = startOfDay(now);
  const yesterday = new Date(today.getTime() - MS_DAY);
  const weekStart = new Date(today.getTime() - 6 * MS_DAY);
  const point = startOfDay(date);

  if (point.getTime() >= today.getTime()) return "today";
  if (point.getTime() >= yesterday.getTime()) return "yesterday";
  if (point.getTime() >= weekStart.getTime()) return "this_week";
  return "earlier";
}

const GROUP_LABELS: Record<ActivityTimelineGroupId, string> = {
  today: "Today",
  yesterday: "Yesterday",
  this_week: "Earlier this week",
  earlier: "Earlier",
};

const GROUP_ORDER: ActivityTimelineGroupId[] = [
  "today",
  "yesterday",
  "this_week",
  "earlier",
];

export function groupActivityTimeline(
  items: ActivityItem[],
  now = new Date(),
): ActivityTimelineGroup[] {
  const buckets = new Map<ActivityTimelineGroupId, ActivityItem[]>();
  for (const id of GROUP_ORDER) buckets.set(id, []);

  for (const item of items) {
    const groupId = timelineGroupIdFor(item.createdAt, now);
    buckets.get(groupId)!.push(item);
  }

  return GROUP_ORDER.filter((id) => (buckets.get(id)?.length ?? 0) > 0).map(
    (id) => ({
      id,
      label: GROUP_LABELS[id],
      items: buckets.get(id)!,
    }),
  );
}

export function kindFromDiscoveryType(type: string): ActivityKind {
  switch (type) {
    case "SERVICE":
      return "new_service";
    case "PRODUCT":
      return "new_product";
    case "EVENT":
      return "new_event";
    case "DEAL":
      return "new_deal";
    case "JOB":
      return "new_job";
    case "PROPERTY":
      return "new_property";
    default:
      return "business_update";
  }
}

export function labelForDiscoveryType(type: string) {
  switch (type) {
    case "SERVICE":
      return "New service";
    case "PRODUCT":
      return "New product";
    case "EVENT":
      return "New event";
    case "DEAL":
      return "New deal";
    case "JOB":
      return "New job";
    case "PROPERTY":
      return "New property";
    default:
      return "Business update";
  }
}

export function kindFromNotificationType(type: string): ActivityKind {
  switch (type) {
    case "DEAL_EXPIRING":
      return "deal_ending";
    case "EVENT_REMINDER":
      return "event_reminder";
    case "QUOTE_RECEIVED":
      return "quote_received";
    case "QUOTE_REQUEST":
      return "quote_request";
    case "QUOTE_ACCEPTED":
      return "quote_accepted";
    case "QUOTE_DECLINED":
      return "quote_declined";
    case "FOLLOW_ACTIVITY":
      return "follow_activity";
    case "SYSTEM":
      return "system_alert";
    case "BUSINESS_UPDATE":
      return "business_verification";
    default:
      return "generic_alert";
  }
}

export function isHighPriorityNotification(type: string) {
  return [
    "DEAL_EXPIRING",
    "EVENT_REMINDER",
    "QUOTE_RECEIVED",
    "QUOTE_REQUEST",
    "QUOTE_ACCEPTED",
    "SYSTEM",
  ].includes(type);
}

export function kindFromQuoteStatus(status: string): ActivityKind {
  switch (status) {
    case "QUOTE_SENT":
      return "quote_reply";
    case "CUSTOMER_ACCEPTED":
      return "quote_accepted";
    case "CUSTOMER_DECLINED":
      return "quote_declined";
    case "EXPIRED":
      return "quote_expiring";
    case "REQUESTED":
    case "VIEWED":
      return "quote_request";
    default:
      return "quote_received";
  }
}

export function quoteStatusLabel(status: string) {
  switch (status) {
    case "QUOTE_SENT":
      return "Quote received";
    case "CUSTOMER_ACCEPTED":
      return "Quote accepted";
    case "CUSTOMER_DECLINED":
      return "Quote declined";
    case "EXPIRED":
      return "Quote expiring";
    case "VIEWED":
      return "Provider viewed";
    case "REQUESTED":
      return "Quote requested";
    case "COMPLETED":
      return "Completed";
    default:
      return "Quote update";
  }
}
