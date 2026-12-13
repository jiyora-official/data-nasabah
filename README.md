# Kunjungan Nasabah (Vercel + Supabase)
Situs statis: tidak perlu build. File utama: index.html.

Deploy: `npm i -g vercel`, lalu di folder ini jalankan `vercel --prod`.
Atau unggah folder ke GitHub dan impor di vercel.com/new (Framework: Other).

Supabase (Dashboard > Authentication):
- URL Configuration: isi Site URL dengan alamat Vercel Anda.
- Providers > Email: matikan "Confirm email" jika ingin daftar tanpa konfirmasi.
