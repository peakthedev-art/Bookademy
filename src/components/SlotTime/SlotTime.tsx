import { formatParis, formatParisDay, isSameParisDay } from "@/domain/parisTime";
import styles from "./SlotTime.module.css";

type SlotTimeProps = {
  start: Date;
  end: Date;
  size?: "large" | "normal";
};

export function SlotTime({ start, end, size = "normal" }: SlotTimeProps) {
  const crossesMidnight = !isSameParisDay(start, end);
  const endDay = formatParisDay(end);

  return (
    <span className={`${styles.slot} ${size === "large" ? styles.large : ""}`}>
      <span className={styles.band}>
        {formatParis(start).time}–{formatParis(end).time}
      </span>
      {crossesMidnight && (
        <span className={styles.nextDay}>
          fin le {endDay.weekday} {endDay.day} {endDay.month}
        </span>
      )}
    </span>
  );
}
