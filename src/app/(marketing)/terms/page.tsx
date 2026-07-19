import { LegalDocument, buildPageMetadata } from "@/components/legal/legal-document";

export const metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms governing use of Atlas — a discovery platform connecting people with businesses, products, services, and events.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      description="Last updated: July 16, 2026. Atlas is a discovery platform, not a marketplace escrow or payment processor."
    >
      <h2>1. Acceptance</h2>
      <p>
        By using Atlas you agree to these Terms. If you do not agree, do not use
        the service.
      </p>
      <h2>2. What Atlas is</h2>
      <p>
        Atlas helps people discover businesses, products, services, events, and
        opportunities. WhatsApp and other external channels remain the contact
        layer. Atlas does not process payments or guarantee transaction outcomes.
      </p>
      <h2>3. Accounts</h2>
      <ul>
        <li>Provide accurate information.</li>
        <li>Keep credentials secure.</li>
        <li>You are responsible for activity under your account.</li>
      </ul>
      <h2>4. Acceptable use</h2>
      <p>
        Do not post spam, fraud, illegal offers, or harmful content. We may hide
        content or suspend accounts that violate these Terms or Community
        Guidelines.
      </p>
      <h2>5. Businesses</h2>
      <p>
        Businesses are responsible for the accuracy of their profiles and
        discoveries. Verification badges indicate review status, not endorsement.
      </p>
      <h2>6. Liability</h2>
      <p>
        Atlas is provided as-is. We are not liable for dealings between users and
        businesses arranged outside the platform.
      </p>
      <h2>7. Contact</h2>
      <p>Questions: legal@atlas.local (replace with production contact).</p>
    </LegalDocument>
  );
}
