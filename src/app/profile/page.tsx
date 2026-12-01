import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader/AppHeader";
import { ChangePasswordForm } from "@/components/ChangePasswordForm/ChangePasswordForm";
import { PageHeading } from "@/components/PageHeading/PageHeading";
import { ProfileForm } from "@/components/ProfileForm/ProfileForm";
import { ROLE_LABELS } from "@/domain/labels";
import { ROLE } from "@/domain/types";
import { requireRole } from "@/server/auth/currentUser";
import { getProfile } from "@/server/profile/profile";
import styles from "./profile.module.css";

export default async function ProfilePage() {
  const user = await requireRole(ROLE.STUDENT, ROLE.TEACHER, ROLE.MANAGER);
  const profile = await getProfile(user.id);
  if (!profile) {
    notFound();
  }

  return (
    <>
      <AppHeader user={user} />
      <main className={styles.main}>
        <PageHeading
          title="Mon profil"
          description={`Rôle : ${ROLE_LABELS[user.roleId]}. Le rôle est attribué par l'établissement et ne se modifie pas ici.`}
        />
        <div className={styles.layout}>
          <section className={styles.card} aria-labelledby="info-title">
            <h2 id="info-title">Informations personnelles</h2>
            <ProfileForm name={profile.name} surname={profile.surname} email={profile.email} />
          </section>
          <section className={styles.card} aria-labelledby="password-title">
            <h2 id="password-title">Mot de passe</h2>
            <ChangePasswordForm />
          </section>
        </div>
      </main>
    </>
  );
}
