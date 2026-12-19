-- ============================================================================
-- Lush Software Development — Admin Notifications & Email Outbox Migration
-- Target: Hostinger MySQL (InnoDB, utf8mb4)
-- Safe to run once via phpMyAdmin or MySQL CLI (uses IF NOT EXISTS).
-- ============================================================================

CREATE TABLE IF NOT EXISTS admin_notifications (
  id CHAR(36) NOT NULL,
  type VARCHAR(40) NOT NULL,
  reference_id VARCHAR(64) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  email_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  email_provider VARCHAR(20) NULL,
  email_attempts INT NOT NULL DEFAULT 0,
  email_error TEXT NULL,
  last_email_attempt_at DATETIME(3) NULL,
  email_sent_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_notifications_type_ref (type, reference_id),
  KEY idx_admin_notifications_unread (is_archived, is_read, created_at),
  KEY idx_admin_notifications_created (created_at),
  KEY idx_admin_notifications_retry (email_status, email_attempts, last_email_attempt_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
