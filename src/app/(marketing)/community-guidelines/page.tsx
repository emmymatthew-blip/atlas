import { LegalDocument, buildPageMetadata } from "@/components/legal/legal-document";

export const metadata = buildPageMetadata({
  title: "Community Guidelines",
  description:
    "Rules for trustworthy discovery on Atlas — valuable finds, not spam or harm.",
  path: "/community-guidelines",
});

export default function CommunityGuidelinesPage() {
  return (
    <LegalDocument
      title="Community Guidelines"
      description="Atlas optimizes for valuable discoveries and user trust."
    >
      <h2>Be useful</h2>
      <p>
        Share real businesses, products, services, and events. Misleading or
        bait content will be removed.
      </p>
      <h2>Be honest</h2>
      <ul>
        <li>No fake deals or stolen media</li>
        <li>Disclose material conditions for used items</li>
        <li>Keep contact details accurate</li>
      </ul>
      <h2>Be respectful</h2>
      <p>
        No harassment, hate, or illegal content. Report abuse — do not escalate
        conflicts inside Atlas.
      </p>
      <h2>Businesses</h2>
      <p>
        Publish discoveries you own. Do not spam the feed. WhatsApp contacts are
        a privilege — treat customers well.
      </p>
      <h2>Enforcement</h2>
      <p>
        We may hide content, suspend accounts, or escalate reports. Appeals can
        be requested through support once launch channels are live.
      </p>
    </LegalDocument>
  );
}
