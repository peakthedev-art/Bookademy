INSERT INTO users (name, surname, role, password, email) VALUES
  ('Léa', 'Martin', 1, '$2b$12$1jpNnU8VdtIDGZeq5onD0ObQeZS0DUhEXoJRb/hQJai8PTSYIm7mq', 'etudiant@bookademy.test'),
  ('Paul', 'Durand', 2, '$2b$12$eEt6xu0wMJZFdtsQhkWjtO1kg8x6Ffe3znTJdXrvQL/nQWUDPcfOO', 'enseignant@bookademy.test'),
  ('Claire', 'Bernard', 3, '$2b$12$BlVXWhryBOL06wOUIBGISehSHUsb8ZskCjALh1lvI27/1vJZRu.Te', 'gestionnaire@bookademy.test');

INSERT INTO resources (name, type, is_lab, requires_validation) VALUES
  ('Salle A101', 'room', FALSE, FALSE),
  ('Salle B202', 'room', FALSE, TRUE),
  ('Salle TP Informatique', 'room', TRUE, TRUE),
  ('Salle TP Électronique', 'room', TRUE, FALSE),
  ('Vidéoprojecteur 1', 'equipment', FALSE, FALSE),
  ('Caméra 4K', 'equipment', FALSE, TRUE);
