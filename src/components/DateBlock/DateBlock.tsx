import { formatParisDay } from "@/domain/parisTime";
import styles from "./DateBlock.module.css";

type DateBlockProps = {
  date: Date;
};

export function DateBlock({ date }: DateBlockProps) {
  const day = formatParisDay(date);
  return (
    <span className={styles.block} aria-label={`${day.weekday} ${day.day} ${day.month} ${day.year}`}>
      <span className={styles.weekday}>{day.weekday}</span>
      <span className={styles.day}>{day.day}</span>
      <span className={styles.month}>
        {day.month} {day.year}
      </span>
    </span>
  );
}
