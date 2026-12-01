CREATE TABLE roles (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_roles_name UNIQUE (name)
) ENGINE = InnoDB;

INSERT INTO roles (id, name) VALUES
  (1, 'Étudiant'),
  (2, 'Enseignant'),
  (3, 'Gestionnaire');
