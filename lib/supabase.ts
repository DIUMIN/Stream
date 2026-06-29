import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type CameraPreset = {
  id: string
  teacher_id: string
  name: string
  shape: 'round' | 'circle' | 'cut' | 'hex' | 'rect' | 'diamond' | 'shield' | 'blob'
  size: number
  x: number
  y: number
  border: 'none' | 'white' | 'color' | 'glow'
  is_default: boolean
}

export type Room = {
  id: string
  teacher_id: string
  name: string
  code: string
  is_active: boolean
  settings: Record<string, unknown>
  created_at: string
}
