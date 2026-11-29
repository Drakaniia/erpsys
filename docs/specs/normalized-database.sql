`-- ERPSYS standalone 3NF reference schema for MariaDB 10.4+ (XAMPP/phpMyAdmin).
-- Not an app migration. Create and select an empty utf8mb4 database before importing.
-- phpMyAdmin: select the database, Import, Format: SQL, then Import.
-- This file replaces SQLite partial indexes with MariaDB generated-column keys.
-- Import the complete file so DELIMITER blocks are processed as whole statements.`
SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 1;
SET SESSION sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION';
START TRANSACTION;

CREATE TABLE stored_files (
    id VARCHAR(191) PRIMARY KEY,
    object_key VARCHAR(1024) NOT NULL UNIQUE,
    uploaded_by_id VARCHAR(191),
    mime_type VARCHAR(255) NOT NULL,
    size_bytes BIGINT UNSIGNED NOT NULL,
    purged_at VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE users (
    id VARCHAR(191) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255),
    avatar_url VARCHAR(2048),
    role VARCHAR(32) NOT NULL CHECK (role IN ('STUDENT','SBO_OFFICER','ENROLLMENT_ADVISER','ADMIN')),
    blocked_at VARCHAR(191),
    stamp_name VARCHAR(255),
    stamp_graphic_id VARCHAR(191),
    stamp_signature_id VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CONSTRAINT users_stamp_graphic_fk FOREIGN KEY (stamp_graphic_id) REFERENCES stored_files(id),
    CONSTRAINT users_stamp_signature_fk FOREIGN KEY (stamp_signature_id) REFERENCES stored_files(id)
) ENGINE=InnoDB;

ALTER TABLE stored_files
    ADD CONSTRAINT stored_files_uploader_fk FOREIGN KEY (uploaded_by_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE academic_years (
    id VARCHAR(191) PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    semester_label VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 0 CHECK (is_active IN (0,1)),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    active_period_key TINYINT AS (IF(is_active = 1, 1, NULL)) PERSISTENT UNIQUE,
    UNIQUE (label, semester_label)
) ENGINE=InnoDB;

CREATE TABLE profiling_forms (
    academic_year_id VARCHAR(191) PRIMARY KEY REFERENCES academic_years(id) ON DELETE CASCADE,
    provider_form_id VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(255),
    responder_url VARCHAR(2048) NOT NULL,
    updated_by_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE departments (
    id VARCHAR(191) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    code VARCHAR(255) NOT NULL UNIQUE,
    is_active TINYINT(1) NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE department_year_levels (
    department_id VARCHAR(191) NOT NULL REFERENCES departments(id),
    year_level INT NOT NULL CHECK (year_level BETWEEN 1 AND 5),
    adviser_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    is_offered TINYINT(1) NOT NULL DEFAULT 1 CHECK (is_offered IN (0,1)),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (department_id, year_level),
    CHECK (is_offered = 1 OR adviser_id IS NULL)
) ENGINE=InnoDB;

CREATE TABLE student_profiles (
    id VARCHAR(191) PRIMARY KEY,
    user_id VARCHAR(191) NOT NULL UNIQUE REFERENCES users(id),
    student_number VARCHAR(191) NOT NULL UNIQUE CHECK (student_number REGEXP '^[0-9]+$'),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE student_enrollments (
    id VARCHAR(191) PRIMARY KEY,
    student_profile_id VARCHAR(191) NOT NULL REFERENCES student_profiles(id),
    academic_year_id VARCHAR(191) NOT NULL REFERENCES academic_years(id),
    department_id VARCHAR(191) NOT NULL,
    year_level INT NOT NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    UNIQUE (student_profile_id, academic_year_id),
    FOREIGN KEY (department_id, year_level) REFERENCES department_year_levels(department_id, year_level)
) ENGINE=InnoDB;
CREATE INDEX enrollment_roster ON student_enrollments(academic_year_id, department_id, year_level);

CREATE TABLE workflow_steps (
    code VARCHAR(32) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position INT NOT NULL UNIQUE CHECK (position BETWEEN 1 AND 6),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK (position = CASE code WHEN 'ASSESSMENT' THEN 1 WHEN 'SOCIAL_MEDIA' THEN 2
        WHEN 'PROFILING' THEN 3 WHEN 'MUGSHOT' THEN 4 WHEN 'CONSENT' THEN 5
        WHEN 'ENROLLMENT' THEN 6 ELSE 0 END)
) ENGINE=InnoDB;
INSERT INTO workflow_steps(code, name, position) VALUES
    ('ASSESSMENT','Assessment',1), ('SOCIAL_MEDIA','Social Media',2),
    ('PROFILING','Profiling',3), ('MUGSHOT','Mugshot',4),
    ('CONSENT','Consent / Medical',5), ('ENROLLMENT','Enrollment',6);

CREATE TABLE step_submissions (
    id VARCHAR(191) PRIMARY KEY,
    enrollment_id VARCHAR(191) NOT NULL REFERENCES student_enrollments(id),
    step_code VARCHAR(32) NOT NULL CHECK (step_code <> 'ENROLLMENT') REFERENCES workflow_steps(code),
    attempt_no INT NOT NULL CHECK (attempt_no > 0),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    UNIQUE (enrollment_id, step_code, attempt_no)
) ENGINE=InnoDB;

CREATE TABLE submission_evidence (
    submission_id VARCHAR(191) NOT NULL REFERENCES step_submissions(id),
    position INT NOT NULL CHECK (position > 0),
    file_id VARCHAR(191) REFERENCES stored_files(id),
    source_url VARCHAR(2048),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (submission_id, position),
    UNIQUE (submission_id, file_id),
    CHECK ((file_id IS NULL) <> (source_url IS NULL))
) ENGINE=InnoDB;

CREATE TABLE submission_answers (
    submission_id VARCHAR(191) NOT NULL REFERENCES step_submissions(id),
    position INT NOT NULL CHECK (position > 0),
    question_label_at_submission VARCHAR(1024) NOT NULL,
    answer TEXT NOT NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (submission_id, position)
) ENGINE=InnoDB;

-- Append-only business events. Snapshot fields describe what was shown at approval,
-- not the reviewer's current profile; keep the referenced files while retained.
CREATE TABLE submission_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    submission_id VARCHAR(191) NOT NULL REFERENCES step_submissions(id),
    event_type VARCHAR(32) NOT NULL CHECK (event_type IN ('SUBMITTED','VERIFIED','RETURNED','WITHDRAWN')),
    actor_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    actor_label_at_event VARCHAR(255) NOT NULL,
    feedback_note TEXT,
    stamp_name_at_approval VARCHAR(255),
    stamp_graphic_at_approval_id VARCHAR(191) REFERENCES stored_files(id),
    stamp_signature_at_approval_id VARCHAR(191) REFERENCES stored_files(id),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK (event_type = 'VERIFIED' OR (stamp_name_at_approval IS NULL AND
        stamp_graphic_at_approval_id IS NULL AND stamp_signature_at_approval_id IS NULL))
) ENGINE=InnoDB;
CREATE INDEX submission_latest_event ON submission_events(submission_id, id DESC);

CREATE TABLE submission_feedback_chips (
    event_id BIGINT NOT NULL REFERENCES submission_events(id),
    position INT NOT NULL CHECK (position > 0),
    label VARCHAR(255) NOT NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (event_id, position)
) ENGINE=InnoDB;

CREATE TABLE assessment_requirements (
    id VARCHAR(191) PRIMARY KEY,
    label VARCHAR(1024) NOT NULL,
    position INT NOT NULL CHECK (position > 0),
    is_active TINYINT(1) NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE social_media_links (
    id VARCHAR(191) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    position INT NOT NULL CHECK (position > 0),
    is_active TINYINT(1) NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE adviser_availability (
    adviser_id VARCHAR(191) NOT NULL REFERENCES users(id),
    department_id VARCHAR(191) NOT NULL REFERENCES departments(id),
    academic_year_id VARCHAR(191) NOT NULL REFERENCES academic_years(id),
    is_open TINYINT(1) NOT NULL DEFAULT 0 CHECK (is_open IN (0,1)),
    last_active_at VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (adviser_id, department_id, academic_year_id)
) ENGINE=InnoDB;

CREATE TABLE office_hour_entries (
    id VARCHAR(191) PRIMARY KEY,
    adviser_id VARCHAR(191) NOT NULL REFERENCES users(id),
    department_id VARCHAR(191) NOT NULL REFERENCES departments(id),
    academic_year_id VARCHAR(191) NOT NULL REFERENCES academic_years(id),
    kind VARCHAR(16) NOT NULL CHECK (kind IN ('WEEKLY','EXTRA','CANCEL')),
    iso_weekday INT,
    local_date DATE,
    start_minute INT,
    end_minute INT,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK ((kind = 'WEEKLY' AND iso_weekday IS NOT NULL AND iso_weekday BETWEEN 1 AND 7 AND local_date IS NULL) OR
           (kind IN ('EXTRA','CANCEL') AND iso_weekday IS NULL AND local_date IS NOT NULL)),
    CHECK ((kind = 'CANCEL' AND start_minute IS NULL AND end_minute IS NULL) OR
           (kind <> 'CANCEL' AND start_minute IS NOT NULL AND end_minute IS NOT NULL AND
            start_minute >= 0 AND end_minute <= 1440 AND end_minute - start_minute >= 30 AND
            start_minute MOD 30 = 0 AND end_minute MOD 30 = 0)),
    cancellation_key TINYINT AS (IF(kind = 'CANCEL', 1, NULL)) PERSISTENT,
    UNIQUE (adviser_id, department_id, academic_year_id, local_date, cancellation_key)
) ENGINE=InnoDB;

CREATE TABLE department_transfer_requests (
    id VARCHAR(191) PRIMARY KEY,
    department_id VARCHAR(191) NOT NULL REFERENCES departments(id),
    requester_id VARCHAR(191) NOT NULL REFERENCES users(id),
    owner_id VARCHAR(191) NOT NULL REFERENCES users(id),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACCEPTED','DECLINED','CANCELLED','AUTO_TRANSFERRED','EXPIRED')),
    expires_at VARCHAR(191) NOT NULL,
    responded_at VARCHAR(191),
    resolved_at VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK (requester_id <> owner_id),
    CHECK ((status = 'PENDING') = (resolved_at IS NULL)),
    pending_key TINYINT AS (IF(status = 'PENDING', 1, NULL)) PERSISTENT,
    pending_expires_at VARCHAR(191) AS (IF(status = 'PENDING', expires_at, NULL)) PERSISTENT,
    UNIQUE (department_id, requester_id, pending_key),
    INDEX due_transfers (pending_expires_at)
) ENGINE=InnoDB;

CREATE TABLE department_transfer_levels (
    request_id VARCHAR(191) NOT NULL REFERENCES department_transfer_requests(id),
    year_level INT NOT NULL CHECK (year_level BETWEEN 1 AND 5),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    PRIMARY KEY (request_id, year_level)
) ENGINE=InnoDB;

CREATE TABLE queue_entries (
    id VARCHAR(191) PRIMARY KEY,
    enrollment_id VARCHAR(191) NOT NULL UNIQUE REFERENCES student_enrollments(id),
    state VARCHAR(32) NOT NULL CHECK (state IN ('WAITING','IN_PROGRESS','LEFT','REMOVED','CLOSED')),
    joined_at VARCHAR(191) NOT NULL,
    served_at VARCHAR(191),
    served_by_id VARCHAR(191) REFERENCES users(id),
    removed_by_id VARCHAR(191) REFERENCES users(id),
    undo_until VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK ((state = 'IN_PROGRESS' AND served_at IS NOT NULL AND served_by_id IS NOT NULL) OR
           (state <> 'IN_PROGRESS' AND served_at IS NULL AND served_by_id IS NULL)),
    CHECK ((state = 'REMOVED' AND removed_by_id IS NOT NULL AND undo_until IS NOT NULL) OR
           (state <> 'REMOVED' AND removed_by_id IS NULL AND undo_until IS NULL)),
    active_adviser_id VARCHAR(191) AS (IF(state = 'IN_PROGRESS', served_by_id, NULL)) PERSISTENT UNIQUE,
    INDEX queue_fifo (state, joined_at, id)
) ENGINE=InnoDB;

CREATE TABLE enrollment_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    enrollment_id VARCHAR(191) NOT NULL REFERENCES student_enrollments(id),
    event_type VARCHAR(16) NOT NULL CHECK (event_type IN ('COMPLETED','REVERSED')),
    actor_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    actor_label_at_event VARCHAR(255) NOT NULL,
    reason TEXT,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK (event_type <> 'REVERSED' OR CHAR_LENGTH(TRIM(COALESCE(reason,''))) > 0)
) ENGINE=InnoDB;
CREATE INDEX enrollment_latest_event ON enrollment_events(enrollment_id, id DESC);

CREATE TABLE notifications (
    id VARCHAR(191) PRIMARY KEY,
    recipient_id VARCHAR(191) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    action_kind VARCHAR(64),
    action_label VARCHAR(255),
    read_at VARCHAR(191),
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    CHECK (action_kind IS NOT NULL OR action_label IS NULL)
) ENGINE=InnoDB;
CREATE INDEX inbox ON notifications(recipient_id, created_at DESC);

CREATE TABLE audit_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    actor_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    actor_label_at_event VARCHAR(255) NOT NULL,
    role_at_event VARCHAR(32) NOT NULL,
    action VARCHAR(255) NOT NULL,
    target_ref VARCHAR(1024) NOT NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE TABLE assistant_guidance (
    id INT PRIMARY KEY CHECK (id = 1),
    content MEDIUMTEXT NOT NULL,
    revision INT NOT NULL DEFAULT 1 CHECK (revision > 0),
    updated_by_id VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
    created_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3)),
    updated_at VARCHAR(191) NOT NULL DEFAULT (UTC_TIMESTAMP(3))
) ENGINE=InnoDB;

CREATE VIEW current_step_reviews AS
SELECT s.enrollment_id, s.step_code, s.id AS submission_id,
       COALESCE(ev.event_type, 'PENDING') AS status, ev.created_at AS last_event_at
FROM step_submissions s
LEFT JOIN submission_events ev ON ev.id = (
    SELECT id FROM submission_events WHERE submission_id = s.id ORDER BY id DESC LIMIT 1
)
WHERE s.attempt_no = (
    SELECT MAX(attempt_no) FROM step_submissions
    WHERE enrollment_id = s.enrollment_id AND step_code = s.step_code
);

CREATE VIEW current_enrollment_status AS
SELECT e.id AS enrollment_id, e.student_profile_id, e.academic_year_id, e.department_id, e.year_level,
       CASE WHEN ev.event_type = 'COMPLETED' THEN ev.created_at END AS completed_at,
       CASE WHEN ev.event_type = 'COMPLETED' THEN ev.actor_id END AS completed_by_id,
       CASE WHEN ev.event_type = 'COMPLETED' THEN ev.actor_label_at_event END AS completed_by_label
FROM student_enrollments e
LEFT JOIN enrollment_events ev ON ev.id = (
    SELECT id FROM enrollment_events WHERE enrollment_id = e.id ORDER BY id DESC LIMIT 1
);

CREATE VIEW enrollment_progress AS
SELECT e.enrollment_id, s.code AS step_code, s.name AS step_name, s.position,
       CASE WHEN s.code = 'ENROLLMENT' THEN
           CASE WHEN e.completed_at IS NULL THEN 'PENDING' ELSE 'VERIFIED' END
           WHEN r.status = 'WITHDRAWN' THEN 'PENDING'
           ELSE COALESCE(r.status, 'PENDING') END AS status
FROM current_enrollment_status e CROSS JOIN workflow_steps s
LEFT JOIN current_step_reviews r ON r.enrollment_id = e.enrollment_id AND r.step_code = s.code;

CREATE VIEW waiting_queue AS
SELECT q.id, e.department_id, e.academic_year_id, q.enrollment_id, q.joined_at,
       ROW_NUMBER() OVER (PARTITION BY e.department_id, e.academic_year_id ORDER BY q.joined_at, q.id) AS position
FROM queue_entries q JOIN student_enrollments e ON e.id = q.enrollment_id
WHERE q.state = 'WAITING';

DELIMITER $$

CREATE TRIGGER submission_event_order BEFORE INSERT ON submission_events
FOR EACH ROW
BEGIN
    IF NOT (
        (NEW.event_type = 'SUBMITTED' AND NOT EXISTS (SELECT 1 FROM submission_events WHERE submission_id = NEW.submission_id)) OR
        (NEW.event_type IN ('VERIFIED','RETURNED') AND COALESCE((SELECT event_type FROM submission_events WHERE submission_id = NEW.submission_id ORDER BY id DESC LIMIT 1),'') = 'SUBMITTED') OR
        (NEW.event_type = 'WITHDRAWN' AND COALESCE((SELECT event_type FROM submission_events WHERE submission_id = NEW.submission_id ORDER BY id DESC LIMIT 1),'') = 'VERIFIED')
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'invalid submission event sequence';
    END IF;
END$$

CREATE TRIGGER submission_attempt_order BEFORE INSERT ON step_submissions
FOR EACH ROW
BEGIN
    IF NEW.attempt_no <> 1 + COALESCE((SELECT MAX(attempt_no) FROM step_submissions
        WHERE enrollment_id = NEW.enrollment_id AND step_code = NEW.step_code), 0)
        OR (NEW.attempt_no > 1 AND NOT EXISTS (SELECT 1 FROM current_step_reviews
            WHERE enrollment_id = NEW.enrollment_id AND step_code = NEW.step_code AND status IN ('RETURNED','WITHDRAWN')))
    THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'new attempt requires a returned or withdrawn prior attempt';
    END IF;
END$$

CREATE TRIGGER queue_join_guard BEFORE INSERT ON queue_entries
FOR EACH ROW
BEGIN
    IF NEW.state <> 'WAITING' OR
        (SELECT COUNT(*) FROM current_step_reviews WHERE enrollment_id = NEW.enrollment_id AND status = 'VERIFIED') <> 5
    THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'joining the queue requires five verified steps and WAITING state';
    END IF;
END$$

CREATE TRIGGER queue_scope_guard BEFORE UPDATE ON queue_entries
FOR EACH ROW
BEGIN
    IF NEW.enrollment_id <> OLD.enrollment_id THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'cannot move a ticket to a different enrollment';
    END IF;
END$$

CREATE TRIGGER queue_close_guard BEFORE UPDATE ON queue_entries
FOR EACH ROW
BEGIN
    IF (NEW.state = 'CLOSED') <> EXISTS (SELECT 1 FROM current_enrollment_status
        WHERE enrollment_id = NEW.enrollment_id AND completed_at IS NOT NULL)
    THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'closed ticket must match the enrollment outcome';
    END IF;
END$$

CREATE TRIGGER queue_serving_guard BEFORE UPDATE ON queue_entries
FOR EACH ROW
BEGIN
    IF NEW.state = 'IN_PROGRESS' AND (OLD.state <> 'IN_PROGRESS' OR NEW.served_by_id <> OLD.served_by_id) THEN
        IF EXISTS (
            SELECT 1 FROM queue_entries q
            JOIN student_enrollments other ON other.id = q.enrollment_id
            JOIN student_enrollments current ON current.id = NEW.enrollment_id
            WHERE q.id <> OLD.id AND q.state = 'IN_PROGRESS'
              AND other.department_id = current.department_id AND other.academic_year_id = current.academic_year_id
        ) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'department already serving a student this period';
        END IF;
        IF OLD.state NOT IN ('WAITING','IN_PROGRESS') OR
            (SELECT COUNT(*) FROM current_step_reviews WHERE enrollment_id = NEW.enrollment_id AND status = 'VERIFIED') <> 5
        THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'service requires a waiting or serving ticket and five verified steps';
        END IF;
    END IF;
END$$

CREATE TRIGGER enrollment_scope_guard BEFORE UPDATE ON student_enrollments
FOR EACH ROW
BEGIN
    IF NEW.department_id <> OLD.department_id OR NEW.year_level <> OLD.year_level OR
       NEW.academic_year_id <> OLD.academic_year_id OR NEW.student_profile_id <> OLD.student_profile_id
    THEN
        IF EXISTS (SELECT 1 FROM queue_entries WHERE enrollment_id = OLD.id AND state IN ('WAITING','IN_PROGRESS')) OR
           EXISTS (SELECT 1 FROM enrollment_events WHERE enrollment_id = OLD.id)
        THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'cannot rewrite a live queue scope or an enrollment with completion history';
        END IF;
    END IF;
END$$

CREATE TRIGGER queue_rejoin_guard BEFORE UPDATE ON queue_entries
FOR EACH ROW
BEGIN
    IF NEW.state = 'WAITING' AND OLD.state IN ('LEFT','REMOVED','CLOSED')
       AND ((SELECT COUNT(*) FROM current_step_reviews WHERE enrollment_id = NEW.enrollment_id AND status = 'VERIFIED') <> 5
        OR EXISTS (SELECT 1 FROM current_enrollment_status WHERE enrollment_id = NEW.enrollment_id AND completed_at IS NOT NULL))
    THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'cannot rejoin without five verified steps or while enrolled';
    END IF;
END$$

CREATE TRIGGER enrollment_event_guard BEFORE INSERT ON enrollment_events
FOR EACH ROW
BEGIN
    IF NEW.event_type = 'COMPLETED' AND (
        NEW.actor_id IS NULL OR NOT EXISTS (SELECT 1 FROM queue_entries
            WHERE enrollment_id = NEW.enrollment_id AND state = 'IN_PROGRESS' AND served_by_id = NEW.actor_id) OR
        (SELECT COUNT(*) FROM current_step_reviews WHERE enrollment_id = NEW.enrollment_id AND status = 'VERIFIED') <> 5 OR
        EXISTS (SELECT 1 FROM current_enrollment_status WHERE enrollment_id = NEW.enrollment_id AND completed_at IS NOT NULL)
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'completion requires the serving adviser and five verified steps';
    END IF;
    IF NEW.event_type = 'REVERSED' AND (
        NEW.actor_id IS NULL OR NOT EXISTS (SELECT 1 FROM current_enrollment_status
            WHERE enrollment_id = NEW.enrollment_id AND completed_at IS NOT NULL) OR
        NOT EXISTS (SELECT 1 FROM queue_entries WHERE enrollment_id = NEW.enrollment_id AND state = 'CLOSED')
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'only a completed enrollment with a closed ticket can be reversed';
    END IF;
END$$

CREATE TRIGGER completion_closes_ticket AFTER INSERT ON enrollment_events
FOR EACH ROW
BEGIN
    IF NEW.event_type = 'COMPLETED' THEN
        UPDATE queue_entries SET state = 'CLOSED', served_at = NULL, served_by_id = NULL,
            updated_at = NEW.created_at WHERE enrollment_id = NEW.enrollment_id;
    END IF;
END$$

CREATE TRIGGER reversal_reopens_ticket AFTER INSERT ON enrollment_events
FOR EACH ROW
BEGIN
    IF NEW.event_type = 'REVERSED' THEN
        UPDATE queue_entries SET state = CASE WHEN (SELECT COUNT(*) FROM current_step_reviews
            WHERE enrollment_id = NEW.enrollment_id AND status = 'VERIFIED') = 5 THEN 'WAITING' ELSE 'LEFT' END,
            joined_at = NEW.created_at, updated_at = NEW.created_at WHERE enrollment_id = NEW.enrollment_id;
    END IF;
END$$

DELIMITER ;

-- Mutable relations: writers set updated_at when changing a row; the only writes
-- performed by this DDL (seed inserts and ticket changes) set it automatically.
COMMIT;
