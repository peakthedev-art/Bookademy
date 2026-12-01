import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/currentUser";
import { getHomePath } from "@/server/auth/roles";

export default async function HomePage() {
  const user = await getCurrentUser();
  redirect(user ? getHomePath(user.roleId) : "/login");
}
