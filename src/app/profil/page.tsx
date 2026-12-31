import { requireUser } from "@/lib/auth";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser();
  return <ProfileForm user={user} />;
}
