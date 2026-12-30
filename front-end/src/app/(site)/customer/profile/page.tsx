"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ProfileCard from "@/components/profile/ProfileCard";
import PersonalDetailsForm, { User } from "@/components/profile/PersonalDetailsForm";
import styles from "@/components/profile/profile.module.css";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User>({ name: "nita", email: "hi@gmail.com", phone: "02334213" });

  return (
    <main className={styles.page}>
      <h1>My profile</h1>
      <p>Manage your personal information.</p>
      <div className={styles.grid}>
        <ProfileCard name={user.name} email={user.email} onLogout={() => router.push("/auth/login")} />
        <PersonalDetailsForm user={user} onSave={setUser} />
      </div>
    </main>
  );
}