CREATE DATABASE IF NOT EXISTS quiz_ingles CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_ingles;

-- Execute somente em uma base nova. Não apaga dados existentes.
CREATE TABLE conjunto_exercicios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  titulo VARCHAR(255) NOT NULL,
  finalizado_em DATETIME NULL,
  quantidae_acertos INT UNSIGNED NOT NULL DEFAULT 0,
  quantidade_erros INT UNSIGNED NOT NULL DEFAULT 0,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE questao (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conjunto_id BIGINT UNSIGNED NOT NULL,
  id_original INT UNSIGNED NOT NULL,
  ordem INT UNSIGNED NOT NULL,
  nivel VARCHAR(100) NULL,
  categoria VARCHAR(150) NULL,
  enunciado TEXT NOT NULL,
  explicacao TEXT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_questao_conjunto FOREIGN KEY (conjunto_id) REFERENCES conjunto_exercicios (id) ON DELETE CASCADE,
  UNIQUE KEY uq_questao_id_original (conjunto_id, id_original),
  UNIQUE KEY uq_questao_ordem (conjunto_id, ordem)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE alternativa (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  questao_id BIGINT UNSIGNED NOT NULL,
  codigo VARCHAR(20) NOT NULL,
  ordem INT UNSIGNED NOT NULL,
  texto TEXT NOT NULL,
  explicacao TEXT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_alternativa_questao FOREIGN KEY (questao_id) REFERENCES questao (id) ON DELETE CASCADE,
  UNIQUE KEY uq_alternativa_codigo (questao_id, codigo),
  UNIQUE KEY uq_alternativa_ordem (questao_id, ordem),
  UNIQUE KEY uq_alternativa_questao_id (questao_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE gabarito (
  questao_id BIGINT UNSIGNED NOT NULL,
  alternativa_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (questao_id),
  CONSTRAINT fk_gabarito_alternativa FOREIGN KEY (questao_id, alternativa_id) REFERENCES alternativa (questao_id, id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE resposta (
  questao_id BIGINT UNSIGNED NOT NULL,
  alternativa_id BIGINT UNSIGNED NOT NULL,
  respondida_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (questao_id),
  CONSTRAINT fk_resposta_alternativa FOREIGN KEY (questao_id, alternativa_id) REFERENCES alternativa (questao_id, id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
