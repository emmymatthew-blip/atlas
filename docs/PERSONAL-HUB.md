# Personal Hub (Profile v3)

## Philosophy

`/profile` is the user’s **home on Atlas** — not a settings dump.

It answers:

1. Who am I?
2. What is happening?
3. What should I do next?
4. What have I created?

Navigation is secondary. Sign out is never a primary action.

Design: **Atlas Pulse** (dark-first, Atlas Rose, premium spacing, large type).

---

## Component hierarchy

```
ProfilePage (SSR)
└─ getPersonalHub(userId)
   └─ PersonalHub
      ├─ ProfileHero
      ├─ JourneyCard
      ├─ QuickStats
      ├─ ActionCard          # Continue where you left off
      ├─ MySpaces
      ├─ RecentActivityPreview
      ├─ CreatorPreview
      ├─ BusinessPreview
      ├─ CollectionsPreview
      └─ SettingsList        # bottom only
```

Paths:

- Page: `src/app/(app)/profile/page.tsx`
- Service: `src/features/profile/services/hub-service.ts`
- Components: `src/features/profile/components/*`

---

## Journey system

Post-signup onboarding lives on Profile as **Atlas journey**.

| Step | Done when |
|------|-----------|
| Account created | User exists |
| First discovery published | ≥1 PUBLISHED discovery as creator |
| Create first business | Owns ≥1 business |
| Publish first service | ≥1 PUBLISHED SERVICE |
| Receive first quote | Customer received quote **or** provider has any request |
| Reach 100 discovery views | Interaction VIEW* count on owned discoveries ≥ 100 |

Completion % = done steps / total steps.

Incomplete steps deep-link to the relevant create/flow page.

---

## Progress & identity

**Profile completion** (hero): displayName, avatar, bio, username, location, interests.

**Role label:**

- Explorer
- Creator
- Business Owner
- Creator + Business

---

## Quick actions strategy

`ActionCard` only shows **relevant** next steps:

- Continue unfinished draft
- Respond to quote requests (provider)
- Finish incomplete business profile
- Complete creator / personal profile
- View unread activity
- Fallback: publish first discovery

No static chip dump.

---

## Spaces & previews

| Section | Purpose |
|---------|---------|
| My Spaces | Premium cards → Creator / Business / Collections / Activity |
| Creator preview | Latest discoveries or empty CTA |
| Business preview | Owned businesses or create CTA |
| Collections preview | Recent collections + saved counts |
| Recent activity | Max 5 items → `/activity` |

---

## Settings placement

Bottom section only:

- Account / Privacy (anchors)
- Notifications → Activity prefs
- Appearance (theme toggle)
- Help / About
- Sign out (ghost, de-emphasized)

---

## Future integrations

- Followers / Reviews / Sales stats (keys reserved on `HubStat`)
- Full account edit surface (beyond displayName)
- Collaborative collections
- Performance summary on creator preview
- Guided journey celebrations / rewards
