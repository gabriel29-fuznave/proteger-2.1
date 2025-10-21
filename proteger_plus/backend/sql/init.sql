-- Cria schema inicial e tabelas
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  birthdate DATE,
  school TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TYPE IF NOT EXISTS case_status AS ENUM ('open','in_progress','closed');

CREATE TABLE IF NOT EXISTS cases (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  reporter TEXT,
  description TEXT,
  date_reported DATE DEFAULT now(),
  status case_status DEFAULT 'open',
  confidentiality BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now()
);
