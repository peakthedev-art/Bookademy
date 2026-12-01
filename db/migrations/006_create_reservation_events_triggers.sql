CREATE TRIGGER trg_reservation_events_block_update
BEFORE UPDATE ON reservation_events
FOR EACH ROW
SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'reservation_events is append-only: UPDATE is forbidden';

CREATE TRIGGER trg_reservation_events_block_delete
BEFORE DELETE ON reservation_events
FOR EACH ROW
SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'reservation_events is append-only: DELETE is forbidden';
