import { createBrowserClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;

const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)!;

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Client publik (Client-side / Anon auth scope dengan PKCE & cookie support)
export const supabasePublic =
  typeof window !== 'undefined'
    ? createBrowserClient(supabaseUrl, supabaseAnonKey)
    : createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          flowType: 'pkce',
        },
      });

// PostgREST menjawab 416 saat halaman melewati data terakhir; itu hasil kosong, bukan kesalahan.
const fetchEmptyPastEnd: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  if (res.status !== 416 || !res.headers.get('content-range')?.startsWith('*/')) return res;
  return new Response('[]', { status: 200, headers: res.headers });
};

// Client admin (Server-side bypass RLS untuk pendaftaran & verifikasi role)
export const supabaseAdmin =
  typeof window === 'undefined' && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        global: { fetch: fetchEmptyPastEnd },
      })
    : (null as unknown as ReturnType<typeof createClient>);
