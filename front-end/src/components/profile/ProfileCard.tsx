import Link from "next/link";
import styles from "./profile.module.css";

type Props = { name: string; email: string; onLogout: () => void };

export default function ProfileCard({ name, email, onLogout }: Props) {
  return (
    <aside className={`${styles.card} ${styles.side}`}>
      <div className={styles.avatar} aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
        </svg>
      </div>
      <h2>{name}</h2>
      <p>{email}</p>
      <Link href="/bookings" className={styles.outline}>My bookings</Link>
      <button type="button" className={styles.logout} onClick={onLogout}>Log out</button>
    </aside>
  );
}