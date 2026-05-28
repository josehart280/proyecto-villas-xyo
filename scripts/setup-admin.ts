/**
 * Admin Setup Script - Run once to create admin user and configure DB
 * Usage: npx tsx scripts/setup-admin.ts
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://ffcewwdtnvsdldbetlyd.supabase.co'
// You need the SERVICE_ROLE key (not anon) to create users and alter tables
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ Set SUPABASE_SERVICE_ROLE_KEY environment variable first!')
  console.error('   Find it in Supabase Dashboard > Settings > API > service_role key')
  console.error('   Run: $env:SUPABASE_SERVICE_ROLE_KEY="your-key-here"')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function main() {
  console.log('🔧 Setting up admin for Villas Xyo...\n')

  // Step 1: Add role column to profiles table
  console.log('1️⃣ Adding role column to profiles...')
  const { error: alterError } = await supabase.rpc('exec_sql', {
    sql: "ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';"
  }).catch(() => ({ error: { message: 'RPC not available, trying raw query...' } })) as any

  if (alterError) {
    console.log('   ⚠️  Could not add role column via RPC. Please run this SQL manually:')
    console.log("   ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';")
  } else {
    console.log('   ✅ Role column added')
  }

  // Step 2: Create admin user
  console.log('\n2️⃣ Creating admin user...')
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: 'XiomaCarlos@VillasXyo.com',
    password: 'VillasXyo1970!',
    email_confirm: true,
    user_metadata: { nombre: 'Xiomara & Carlos' }
  })

  if (authError) {
    if (authError.message.includes('already been registered') || authError.message.includes('already exists')) {
      console.log('   ℹ️  Admin user already exists, skipping creation')
    } else {
      console.error('   ❌ Error creating user:', authError.message)
    }
  } else {
    console.log('   ✅ Admin user created:', authData.user?.id)

    // Step 3: Create/update profile with admin role
    console.log('\n3️⃣ Setting admin role in profile...')
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: authData.user!.id,
        nombre: 'Xiomara & Carlos',
        email: 'XiomaCarlos@VillasXyo.com',
        role: 'admin'
      }, { onConflict: 'id' })

    if (profileError) {
      console.error('   ❌ Error setting profile:', profileError.message)
      console.log("   Try manually: UPDATE profiles SET role = 'admin' WHERE email = 'XiomaCarlos@VillasXyo.com';")
    } else {
      console.log('   ✅ Admin profile configured')
    }
  }

  // Step 4: Create storage bucket
  console.log('\n4️⃣ Creating site-images storage bucket...')
  const { error: bucketError } = await supabase.storage.createBucket('site-images', {
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    fileSizeLimit: 5242880 // 5MB
  })

  if (bucketError) {
    if (bucketError.message.includes('already exists')) {
      console.log('   ℹ️  Bucket already exists')
    } else {
      console.error('   ❌ Error creating bucket:', bucketError.message)
    }
  } else {
    console.log('   ✅ Storage bucket created')
  }

  console.log('\n🎉 Admin setup complete!')
  console.log('   Email: XiomaCarlos@VillasXyo.com')
  console.log('   Password: VillasXyo1970!')
  console.log('   URL: http://localhost:3000/admin')
}

main().catch(console.error)
