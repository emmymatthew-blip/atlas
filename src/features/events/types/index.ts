export type EventFormFields = {
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt?: string | null;
  organizer: string;
  externalUrl?: string | null;
};
