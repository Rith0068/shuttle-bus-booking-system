import { InputHTMLAttributes, useId } from "react";
import styles from "./profile.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

export default function FormField({ label, hint, ...input }: Props) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...input} />
      {hint && <small>{hint}</small>}
    </div>
  );
}