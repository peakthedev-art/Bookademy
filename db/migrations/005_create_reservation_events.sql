CREATE TABLE reservation_events (
  id INT NOT NULL AUTO_INCREMENT,
  reservation_id INT NOT NULL,
  actor_id INT NOT NULL,
  action ENUM('requested', 'approved', 'rejected', 'cancelled') NOT NULL,
  old_status ENUM('pending', 'approved', 'rejected', 'cancelled') NULL,
  new_status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reservation_events_reservation FOREIGN KEY (reservation_id) REFERENCES reservations (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_reservation_events_actor FOREIGN KEY (actor_id) REFERENCES users (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  INDEX idx_reservation_events_reservation (reservation_id),
  INDEX idx_reservation_events_actor (actor_id),
  INDEX idx_reservation_events_created_at (created_at)
) ENGINE = InnoDB;
