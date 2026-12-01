CREATE TABLE reservations (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  resource_id INT NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reservations_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_reservations_resource FOREIGN KEY (resource_id) REFERENCES resources (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT chk_reservations_end_after_start CHECK (end_at > start_at),
  INDEX idx_reservations_resource_slot (resource_id, status, start_at, end_at),
  INDEX idx_reservations_user_slot (user_id, status, start_at, end_at)
) ENGINE = InnoDB;
