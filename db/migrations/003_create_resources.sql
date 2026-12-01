CREATE TABLE resources (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('room', 'equipment') NOT NULL,
  is_lab BOOLEAN NOT NULL DEFAULT FALSE,
  requires_validation BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_resources_name UNIQUE (name),
  CONSTRAINT chk_resources_lab_is_room CHECK (is_lab = FALSE OR type = 'room')
) ENGINE = InnoDB;
