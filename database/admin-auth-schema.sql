-- =====================================================
-- ASCOT Admin Authentication Schema
-- =====================================================
-- This schema defines the database structure for admin user
-- authentication and management in the ASCOT system.
-- =====================================================

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_id FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_status ON admin_users(status);
CREATE INDEX IF NOT EXISTS idx_admin_users_created_at ON admin_users(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Allow users to view their own admin record
CREATE POLICY "Users can view their own admin record"
  ON admin_users
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Allow service role to manage admin records (for signup)
CREATE POLICY "Service role can manage admin records"
  ON admin_users
  USING (auth.role() = 'service_role');

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_admin_users_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_admin_users_updated_at
BEFORE UPDATE ON admin_users
FOR EACH ROW
EXECUTE FUNCTION update_admin_users_timestamp();

-- Create trigger to update last_login
CREATE OR REPLACE FUNCTION update_admin_users_last_login()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE admin_users
  SET last_login = CURRENT_TIMESTAMP
  WHERE user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Admin Sessions Table (Optional - for tracking sessions)
-- =====================================================
CREATE TABLE IF NOT EXISTS admin_sessions (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT NOT NULL,
  session_token VARCHAR(500) NOT NULL UNIQUE,
  ip_address INET,
  user_agent TEXT,
  login_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  logout_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_id FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
);

-- Create indexes for admin_sessions
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON admin_sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_is_active ON admin_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_login_at ON admin_sessions(login_at DESC);

-- Enable RLS on admin_sessions
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policy for admin_sessions
CREATE POLICY "Admins can view their own sessions"
  ON admin_sessions
  FOR SELECT
  USING (
    admin_id IN (
      SELECT id FROM admin_users WHERE user_id = auth.uid()
    )
  );

-- =====================================================
-- Admin Activity Audit Log Table (Optional)
-- =====================================================
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT NOT NULL,
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100),
  record_id VARCHAR(255),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_admin_id FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
);

-- Create indexes for audit logs
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_id ON admin_audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_action ON admin_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_timestamp ON admin_audit_logs(timestamp DESC);

-- Enable RLS on admin_audit_logs
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- Sample INSERT (for testing)
-- =====================================================
-- Note: Replace these with actual values and UUID
-- This is just an example of how to insert admin users

-- INSERT INTO admin_users (
--   user_id,
--   email,
--   first_name,
--   last_name,
--   role,
--   status
-- ) VALUES (
--   'your-uuid-here',
--   'admin@example.com',
--   'John',
--   'Doe',
--   'admin',
--   'active'
-- );

-- =====================================================
-- View for Admin User Summary
-- =====================================================
CREATE OR REPLACE VIEW admin_users_summary AS
SELECT
  id,
  user_id,
  email,
  first_name,
  last_name,
  CONCAT(first_name, ' ', last_name) AS full_name,
  role,
  status,
  last_login,
  created_at,
  updated_at,
  CASE
    WHEN last_login IS NULL THEN 'Never'
    ELSE to_char(last_login, 'YYYY-MM-DD HH24:MI:SS')
  END AS last_login_formatted
FROM admin_users
ORDER BY created_at DESC;

-- =====================================================
-- Grant permissions
-- =====================================================
-- These permissions ensure the application can access the tables

GRANT SELECT, INSERT, UPDATE ON admin_users TO authenticated;
GRANT SELECT, INSERT, UPDATE ON admin_sessions TO authenticated;
GRANT SELECT ON admin_audit_logs TO authenticated;
GRANT SELECT ON admin_users_summary TO authenticated;

-- Service role needs full access for migrations
GRANT ALL PRIVILEGES ON admin_users TO service_role;
GRANT ALL PRIVILEGES ON admin_sessions TO service_role;
GRANT ALL PRIVILEGES ON admin_audit_logs TO service_role;
