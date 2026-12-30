"use client";
import { FormEvent, useState } from "react";
import FormField from "./FormField";
import styles from "./profile.module.css";

export type User = { name: string; email: string; phone: string };
type Props = { user: User; onSave: (user: User) => void | Promise<void> };

export default function PersonalDetailsForm({ user, onSave }: Props) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setMessage("Enter your full name.");
    if (!/^0\d{7,9}$/.test(phone)) return setMessage("Enter a phone number of 8 to 10 digits, starting with 0.");
    setSaving(true);
    setMessage("");
    try {
      await onSave({ ...user, name: name.trim(), phone });
      setMessage("Changes saved.");
    } catch {
      setMessage("Changes were not saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2>Personal details</h2>
      <FormField label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
      <FormField label="Email address" type="email" value={user.email} readOnly hint="Email is fixed in this demo." />
      <FormField label="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button className={styles.save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      <p role="status">{message}</p>
    </form>
  );
}