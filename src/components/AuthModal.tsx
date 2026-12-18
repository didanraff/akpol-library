import { LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.ts';
import type { AuthBootstrapStatus, UserProfile } from '../types.ts';
import { LibraryArtwork } from './LibraryArtwork.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: UserProfile) => void;
  initialMode?: 'member_login' | 'member_register' | 'admin';
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'member_login',
}: AuthModalProps) {
  const [mode, setMode] = useState<'member_login' | 'member_register' | 'admin'>(initialMode);
  const [bootstrap, setBootstrap] = useState<AuthBootstrapStatus | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Teknologi Informasi');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    apiRequest<AuthBootstrapStatus>('/api/auth/bootstrap-status')
      .then((res) => setBootstrap(res))
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const isFirstRunAdminClaim =
    mode === 'admin' && bootstrap !== null && !bootstrap.adminClaimed && !bootstrap.hasEnvPasscode;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'member_register') {
        const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, department, password }),
        });
        onSuccess(res.token, res.user);
        onClose();
        return;
      }

      if (isFirstRunAdminClaim) {
        const res = await apiRequest<{ token: string; user: UserProfile }>(
          '/api/auth/claim-admin',
          {
            method: 'POST',
            body: JSON.stringify({
              name: name || 'Admin Dans Library',
              email,
              password,
            }),
          }
        );
        onSuccess(res.token, res.user);
        onClose();
        return;
      }

      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          role: mode === 'admin' ? 'admin' : 'member',
        }),
      });
      onSuccess(res.token, res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses akun.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Aesthetic Architectural Library Visual Panel */}
          <div className="relative md:col-span-5 min-h-44 md:min-h-full bg-slate-900 overflow-hidden">
            <LibraryArtwork
              variant="hall"
              alt="Ruang Baca Estetik Dans Library"
              className="h-48 w-full md:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs font-medium text-amber-300">
                Portal Dans Library
              </p>
              <p className="mt-1 font-display text-xl font-bold leading-tight text-balance">
                Ruang Baca &amp; Literasi Digital
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                Pinjam koleksi kurasi, pantau jadwal baca, dan terima pengingat jatuh tempo otomatis.
              </p>
            </div>
          </div>

          {/* Clean Portal Form Panel */}
          <div className="md:col-span-7 p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 id="auth-modal-title" className="font-display text-lg font-bold text-slate-900">
                  {mode === 'member_register'
                    ? 'Pendaftaran Anggota Baru'
                    : mode === 'admin'
                      ? isFirstRunAdminClaim
                        ? 'Atur Akun Admin Pertama'
                        : 'Masuk Portal Admin'
                      : 'Masuk Portal Member'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {mode === 'member_register'
                    ? 'Email Anda digunakan untuk notifikasi pengingat jatuh tempo.'
                    : mode === 'admin'
                      ? isFirstRunAdminClaim
                        ? 'Buat akses Admin Dans Library pertama untuk mengelola koleksi.'
                        : 'Kelola koleksi, pantau sirkulasi real-time, dan unduh laporan.'
                      : 'Masuk cepat untuk meminjam buku online dan melihat riwayat.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Minimalist Segmented Switcher */}
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('member_login');
                  setError(null);
                }}
                className={`rounded-lg px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'member_login'
                    ? 'bg-white text-[#0F2942] shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('member_register');
                  setError(null);
                }}
                className={`rounded-lg px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'member_register'
                    ? 'bg-white text-[#0F2942] shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daftar Baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('admin');
                  setError(null);
                }}
                className={`rounded-lg px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'admin'
                    ? 'bg-white text-[#0F2942] shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {(mode === 'member_register' || isFirstRunAdminClaim) && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      isFirstRunAdminClaim ? 'Admin Dans Library' : 'Contoh: Dinda Prameswari'
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F2942] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {!(mode === 'admin' && bootstrap?.hasEnvPasscode) && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F2942] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {mode === 'member_register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Unit / Fakultas / Divisi
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Contoh: Teknologi Informasi"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F2942] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {mode === 'admin' && bootstrap?.hasEnvPasscode
                    ? 'Passcode Admin Server'
                    : 'Kata Sandi'}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F2942] focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A5C] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {mode === 'member_register' ? (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>{loading ? 'Mendaftarkan...' : 'Daftar & Masuk'}</span>
                  </>
                ) : mode === 'admin' ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      {loading
                        ? 'Memverifikasi...'
                        : isFirstRunAdminClaim
                          ? 'Simpan & Masuk Admin'
                          : 'Masuk Portal Admin'}
                    </span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    <span>{loading ? 'Memproses...' : 'Masuk Sekarang'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
