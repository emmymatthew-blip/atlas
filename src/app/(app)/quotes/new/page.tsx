import { redirect } from "next/navigation";

/** Legacy entry — quote requests now start from the service discovery. */
export default function LegacyNewQuotePage() {
  redirect("/discover");
}
