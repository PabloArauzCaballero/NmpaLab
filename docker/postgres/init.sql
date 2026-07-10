CREATE TABLE IF NOT EXISTS lab_events (
  id BIGSERIAL PRIMARY KEY,
  event_type VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO lab_events (event_type, description)
VALUES
  ('startup', 'Base de datos inicializada para el laboratorio de Nmap'),
  ('architecture', 'PostgreSQL debe permanecer en la red interna en modo seguro');
