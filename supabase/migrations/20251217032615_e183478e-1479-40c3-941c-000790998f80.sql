-- Add user_id column to contacts table
ALTER TABLE contacts ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing permissive policy
DROP POLICY IF EXISTS "Allow all operations on contacts" ON contacts;

-- Create user-specific policies
CREATE POLICY "Users can view own contacts" ON contacts
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own contacts" ON contacts
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own contacts" ON contacts
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own contacts" ON contacts
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());