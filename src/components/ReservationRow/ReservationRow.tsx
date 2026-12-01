import type { ReactNode } from "react";
import { DateBlock } from "@/components/DateBlock/DateBlock";
import { SlotTime } from "@/components/SlotTime/SlotTime";
import styles from "./ReservationRow.module.css";

type ReservationRowProps = {
  start: Date;
  end: Date;
  title: string;
  details: string;
  status: ReactNode;
  actions?: ReactNode;
  muted?: boolean;
};

export function ReservationRow({ start, end, title, details, status, actions, muted = false }: ReservationRowProps) {
  return (
    <li className={`${styles.row} ${muted ? styles.muted : ""}`}>
      <DateBlock date={start} />
      <div className={styles.body}>
        <SlotTime start={start} end={end} size="large" />
        <p className={styles.title}>{title}</p>
        <p className={styles.details}>{details}</p>
      </div>
      <div className={styles.side}>
        {status}
        {actions}
      </div>
    </li>
  );
}
