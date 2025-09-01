-- Enable Row Level Security
-- Note: app.jwt_secret is automatically managed by Supabase, no need to set it manually

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES profiles(id) NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0.00,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create group_members table
CREATE TABLE IF NOT EXISTS group_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'expense', 'refund')),
  amount DECIMAL(10,2) NOT NULL,
  description TEXT NOT NULL,
  merchant_name TEXT,
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  invited_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days')
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Groups policies
CREATE POLICY "Users can view groups they're members of" ON groups FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = groups.id AND user_id = auth.uid()
  )
);
CREATE POLICY "Users can create groups" ON groups FOR INSERT WITH CHECK (created_by = auth.uid());
CREATE POLICY "Group owners can update groups" ON groups FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = groups.id AND user_id = auth.uid() AND role = 'owner'
  )
);

-- Group members policies
CREATE POLICY "Users can view group members for groups they're in" ON group_members FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members gm 
    WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid()
  )
);
CREATE POLICY "Group creators can add themselves as owners" ON group_members FOR INSERT WITH CHECK (
  user_id = auth.uid() AND (
    -- Allow if user is the group creator
    EXISTS (
      SELECT 1 FROM groups 
      WHERE id = group_members.group_id AND created_by = auth.uid()
    )
    OR
    -- Allow if user is already an owner of the group (for adding other members)
    EXISTS (
      SELECT 1 FROM group_members gm 
      WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid() AND gm.role = 'owner'
    )
  )
);
CREATE POLICY "Group owners can update members" ON group_members FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM group_members gm 
    WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid() AND gm.role = 'owner'
  )
);
CREATE POLICY "Group owners can delete members" ON group_members FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM group_members gm 
    WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid() AND gm.role = 'owner'
  )
);

-- Transactions policies
CREATE POLICY "Users can view transactions for groups they're in" ON transactions FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = transactions.group_id AND user_id = auth.uid()
  )
);
CREATE POLICY "Users can create transactions for groups they're in" ON transactions FOR INSERT WITH CHECK (
  user_id = auth.uid() AND 
  EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = transactions.group_id AND user_id = auth.uid()
  )
);

-- Invitations policies
CREATE POLICY "Users can view invitations sent to them" ON invitations FOR SELECT USING (
  email = (SELECT email FROM auth.users WHERE id = auth.uid()) OR
  invited_by = auth.uid()
);
CREATE POLICY "Group members can create invitations" ON invitations FOR INSERT WITH CHECK (
  invited_by = auth.uid() AND
  EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = invitations.group_id AND user_id = auth.uid()
  )
);

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON groups FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update group balance after transaction
CREATE OR REPLACE FUNCTION update_group_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE groups 
    SET balance = balance + 
      CASE 
        WHEN NEW.type = 'deposit' THEN NEW.amount
        WHEN NEW.type = 'expense' THEN -NEW.amount
        WHEN NEW.type = 'refund' THEN NEW.amount
        ELSE 0
      END
    WHERE id = NEW.group_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE groups 
    SET balance = balance - 
      CASE 
        WHEN OLD.type = 'deposit' THEN OLD.amount
        WHEN OLD.type = 'expense' THEN -OLD.amount
        WHEN OLD.type = 'refund' THEN OLD.amount
        ELSE 0
      END
    WHERE id = OLD.group_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update group balance
CREATE TRIGGER update_group_balance_trigger
  AFTER INSERT OR DELETE ON transactions
  FOR EACH ROW EXECUTE PROCEDURE update_group_balance();
