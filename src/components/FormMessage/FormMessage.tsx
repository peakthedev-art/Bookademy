import styles from "./FormMessage.module.css";

type FormMessageProps = {
  error: string | null;
  success: string | null;
};

export function FormMessage({ error, success }: FormMessageProps) {
  if (error) {
    return (
      <p className={`${styles.message} ${styles.error}`} role="alert">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p className={`${styles.message} ${styles.success}`} role="status">
        {success}
      </p>
    );
  }
  return null;
}
