import { redirect } from "next/navigation";

/** Feed-first entry: Discover is the primary Atlas surface. */
export default function RootPage() {
  redirect("/discover");
}
