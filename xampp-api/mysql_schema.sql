-- Importar en phpMyAdmin: elige la base "dilema-prisionero" → pestaña "Importar" (sube este archivo)
--    o pestaña "SQL" → pega todo el CREATE TABLE y pulsa Continuar.

CREATE TABLE IF NOT EXISTS dpi_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id VARCHAR(80) NOT NULL,
  dpi_session_id VARCHAR(64) NOT NULL DEFAULT '',
  event_payload JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_dpi_user (user_id),
  KEY idx_dpi_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS dpi_player_names (
  user_id VARCHAR(80) NOT NULL,
  display_name VARCHAR(200) NOT NULL DEFAULT '',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
