# Atlas Quote Engine Architecture

> **Status:** Implemented (Milestone — Quote Engine)  
> **Last updated:** July 17, 2026

## Purpose

Professional quote workflow for **SERVICE** discoveries. Customers request quotes; providers send proposals; customers accept or decline. WhatsApp remains the post-accept conversation channel.

## Non-goals (hard rules)

| Do not | Why |
|--------|-----|
| Create a `Quote` Discovery type | Quotes are a workflow, not feed content |
| Create a `Service` table | Services are `Discovery` rows with `type = SERVICE` |
| Create Completed Projects / Portfolio tables | Out of scope for this milestone |
| Replace WhatsApp | Accept → continue on WhatsApp |

## Attachment surface

Quotes attach **only** when:

```
Discovery.type = SERVICE
AND Discovery.quoteEnabled = true
```

CTA: **Request Quote** on service detail + discovery card action area → `/quote/request/[discoveryId]`.

## Flow

```
SERVICE Discovery (quoteEnabled)
        ↓
  Request Quote
        ↓
  QuoteRequest (REQUESTED)
        ↓
  Provider review (VIEWED)
        ↓
  Professional Quote (QUOTE_SENT)
        ↓
  Customer decision (CUSTOMER_ACCEPTED | CUSTOMER_DECLINED)
```

Optional later: `EXPIRED`, `COMPLETED`.

## Data model

### Enums

- `QuoteWorkflowStatus`: `REQUESTED` | `VIEWED` | `QUOTE_SENT` | `CUSTOMER_ACCEPTED` | `CUSTOMER_DECLINED` | `EXPIRED` | `COMPLETED`
- `QuoteProposalStatus`: `DRAFT` | `SENT` | `ACCEPTED` | `DECLINED` | `WITHDRAWN` | `EXPIRED`
- `QuoteAttachmentType`: `IMAGE` | `DOCUMENT`
- `QuoteQuestionInputType`: `TEXT` | `TEXTAREA` | `SELECT` | `NUMBER`

### Tables

| Model | Role |
|-------|------|
| `QuoteRequest` | Customer brief tied to a SERVICE discovery + provider |
| `QuoteQuestion` | Reusable category-specific question templates |
| `QuoteAnswer` | Answers on a request (linked to question optionally) |
| `QuoteAttachment` | Reference images/documents on a request |
| `Quote` | Provider proposal (packages/line items, pricing, validity) |

`QuoteRequest` key fields: `customerId`, `providerId`, `discoveryId`, optional `businessId` / `serviceCategoryId`, title, description, project date, location, timeline, budget min/max/label, status.

`Quote` key fields: `quoteRequestId`, `providerId`, title, description, subtotal, discount, total, `lineItems` (JSON), notes, `validUntil`, status.

## Feature module

```
src/features/quotes/
  components/   RequestQuoteButton, QuoteRequestWizard, QuoteRequestDetail,
                ProviderQuoteInbox, QuoteBuilder
  hooks/        useQuoteInbox
  services/     quote-service (create, inbox, send, accept, decline, metrics)
  schemas/      Zod create/send/decision schemas + budget options
  types/        QuoteRequestWithRelations
  utils/        resolveServiceQuestions, budgetFromOption
```

## Routes

| Route | Audience |
|-------|----------|
| `/quote/request/[discoveryId]` | Customer request wizard |
| `/quotes` | Customer request list |
| `/quotes/[id]` | Customer/provider shared request + quote view |
| `/quotes/new` | Redirects to `/discover` (discovery-first) |
| `/business/quotes` | Provider inbox |
| `/business/quotes/[id]` | Provider request detail |
| `/business/quotes/[id]/create` | Quote builder |

## APIs

| Method | Path |
|--------|------|
| `POST` | `/api/v1/quotes/requests` |
| `GET` | `/api/v1/quotes/requests` |
| `GET` | `/api/v1/quotes/requests/[id]` |
| `POST` | `/api/v1/quotes/requests/[id]/quotes` |
| `POST` | `/api/v1/quotes/[id]/accept` |
| `POST` | `/api/v1/quotes/[id]/decline` |
| `GET` | `/api/v1/quotes/inbox` (+ `?metrics=1`, `?businessId=`) |
| `GET` | `/api/v1/quotes/business/[businessId]` |
| `GET` | `/api/v1/quotes/questions?categorySlug=` |

Authorization is enforced in `quote-service` (customer owns requests; provider/business owner may view and quote). RLS policies mirror participant access in `prisma/sql/rls_policies.sql`.

## Dynamic service questions

1. Load `QuoteQuestion` rows for `categorySlug` (and null/default templates).
2. Fall back to built-in defs in `utils/service-questions.ts` (photography, design, construction, cleaning, generic).

Do not hardcode only photography — category slug matching + DB templates.

## Notifications

| Event | Type | Recipient |
|-------|------|-----------|
| New request | `QUOTE_REQUEST` | Provider |
| Quote sent | `QUOTE_RECEIVED` | Customer |
| Accepted | `QUOTE_ACCEPTED` | Provider |
| Declined | `QUOTE_DECLINED` | Provider |

## Analytics

Client/server events:

- `quote_request_started`, `quote_request_submitted`
- `quote_viewed`, `quote_sent`
- `quote_accepted`, `quote_declined`

Business metrics (inbox): conversion rate, average quote value, average response hours.

## WhatsApp

After `CUSTOMER_ACCEPTED`, UI offers **Continue conversation on WhatsApp** using the business WhatsApp number when available. Quotes do not replace messaging.

## Media

Reference uploads use Cloudinary bucket `quotes` (images + PDF documents). Not Supabase Storage.

## Security checklist

- [x] Customer creates own requests only
- [x] Customer views own quotes/requests
- [x] Provider views requests for own services / owned businesses
- [x] Provider creates quotes only for authorized requests
- [x] Server checks in `quote-service`
- [x] RLS policies for quote tables

## Limitations / next

- No payment / deposit on accept
- No multi-quote negotiation rounds UI beyond status history
- No automatic `EXPIRED` job yet
- `COMPLETED` is reserved; no post-job completion flow
- Quote questions seed is minimal; expand per category in ops
- Dashboard embeds inbox; full UX lives at `/business/quotes`
