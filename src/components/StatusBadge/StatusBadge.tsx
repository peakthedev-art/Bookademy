import { STATUS_LABELS } from "@/domain/labels";
import type { ReservationStatus } from "@/domain/types";
import styles from "./StatusBadge.module.css";

type StatusBadgeProps = {
  status: ReservationStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[status]}`}>{STATUS_LABELS[status]}</span>;
}
