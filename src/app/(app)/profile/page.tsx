import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { getPersonalHub } from "@/features/profile";
import { PersonalHub } from "@/features/profile/components";
import { serializeForClient } from "@/lib/serialize";

export const metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const auth = await getAuthUser();
  if (!auth) {
    redirect("/login?next=/profile");
  }

  let hub;
  try {
    hub = await getPersonalHub(auth.id);
  } catch {
    redirect("/login?next=/profile");
  }

  return <PersonalHub data={serializeForClient(hub)} />;
}
