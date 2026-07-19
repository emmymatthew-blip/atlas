import { LegalDocument, buildPageMetadata } from "@/components/legal/legal-document";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Atlas collects, uses, and protects personal data for discovery experiences.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      description="Last updated: July 16, 2026. We minimize personal data in analytics and product systems."
    >
      <h2>1. Data we collect</h2>
      <ul>
        <li>Account data (email, profile basics)</li>
        <li>Content you create (discoveries, businesses, collections)</li>
        <li>Usage events for product improvement (sanitized analytics)</li>
        <li>Location you choose to share for discovery relevance</li>
      </ul>
      <h2>2. How we use data</h2>
      <p>
        To operate Atlas, personalize discovery ranking, prevent abuse, and
        improve the product. We do not sell personal data.
      </p>
      <h2>3. Analytics</h2>
      <p>
        Product analytics (e.g. PostHog when configured) exclude unnecessary PII
        such as emails and phone numbers in event properties.
      </p>
      <h2>4. Sharing</h2>
      <p>
        We share data with infrastructure providers (hosting, auth, storage)
        under contractual protections, and when required by law.
      </p>
      <h2>5. Your choices</h2>
      <ul>
        <li>Update profile and notification preferences</li>
        <li>Request account deletion</li>
        <li>Control location permission on device</li>
      </ul>
      <h2>6. Contact</h2>
      <p>privacy@atlas.local (replace with production contact).</p>
    </LegalDocument>
  );
}
