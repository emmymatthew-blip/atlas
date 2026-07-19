import { BecomeCreatorForm } from "@/features/creator/components/become-creator-form";

export const metadata = {
  title: "Become a creator",
  robots: { index: false, follow: false },
};

export default function BecomeCreatorPage() {
  return <BecomeCreatorForm />;
}
