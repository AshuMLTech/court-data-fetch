CREATE TABLE query_logs (
  id BIGSERIAL PRIMARY KEY,
  case_type VARCHAR(100) NOT NULL,
  case_number VARCHAR(100) NOT NULL,
  filing_year INTEGER NOT NULL,
  query_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  raw_response TEXT,
  parsed_data JSONB,
  success BOOLEAN DEFAULT FALSE,
  error_message TEXT
);

CREATE TABLE case_details (
  id BIGSERIAL PRIMARY KEY,
  case_type VARCHAR(100) NOT NULL,
  case_number VARCHAR(100) NOT NULL,
  filing_year INTEGER NOT NULL,
  parties_plaintiff TEXT,
  parties_defendant TEXT,
  filing_date DATE,
  next_hearing_date DATE,
  case_status VARCHAR(100),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(case_type, case_number, filing_year)
);

CREATE TABLE case_orders (
  id BIGSERIAL PRIMARY KEY,
  case_id BIGINT REFERENCES case_details(id) ON DELETE CASCADE,
  order_date DATE,
  order_title TEXT,
  pdf_url TEXT,
  pdf_filename TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
