CREATE TABLE IF NOT EXISTS quiz_configuracao (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  intervalo_minutos DECIMAL(7,2) NOT NULL DEFAULT 10,
  conjunto_selecionado_id BIGINT UNSIGNED NULL,
  CONSTRAINT fk_config_conjunto FOREIGN KEY (conjunto_selecionado_id) REFERENCES conjunto_exercicios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS quiz_temporizador (
  conjunto_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  modo VARCHAR(10) NOT NULL DEFAULT 'ready',
  prazo_ms BIGINT UNSIGNED NULL,
  restante_ms BIGINT UNSIGNED NULL,
  CONSTRAINT fk_temporizador_conjunto FOREIGN KEY (conjunto_id) REFERENCES conjunto_exercicios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO quiz_configuracao (id, intervalo_minutos) VALUES (1,10) ON DUPLICATE KEY UPDATE id=id;
