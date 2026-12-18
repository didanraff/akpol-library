import {
  AlertTriangle,
  ArrowUpRight,
  BookCheck,
  BookOpen,
  Clock,
  Mail,
  Newspaper,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import {
  formatCurrencyId,
  formatDateId,
  formatDateTimeId,
  getDueCountdownLabel,
} from '../lib/api.ts';
import type {
  ActivityEvent,
  DailyBorrowPoint,
  EmailNotificationLog,
  LoanTransaction,
  PublicOverviewResponse,
  UserProfile,
} from '../types.ts';
import { CirculationCharts } from './CirculationCharts.tsx';
import { JeepMagazineSection } from './JeepMagazineSection.tsx';
import { LibraryArtwork } from './LibraryArtwork.tsx';

interface DashboardViewProps {
  user: UserProfile | null;
  overview: PublicOverviewResponse;
  loans: LoanTransaction[];
  emailLogs: EmailNotificationLog[];
  dailyTrend: DailyBorrowPoint[];
  onRenewLoan: (loanId: string) => Promise<void>;
  onReturnLoan: (loanId: string) => Promise<void>;
  onDispatchReminder: (loanId?: string) => Promise<void>;
  onSimulateDue: (loanId: string, mode: 'approaching' | 'overdue') => Promise<void>;
  onNavigate: (tab: 'magazines' | 'catalog' | 'circulation' | 'notifications' | 'reports') => void;
  onSearchCatalog: (keyword: string) => void;
  onOpenAuth: (mode?: 'member_login' | 'member_register' | 'admin') => void;
}

const ACTIVITY_LABELS: Record<ActivityEvent['type'], string> = {
  pinjam: 'Peminjaman',
  kembali: 'Pengembalian',
  perpanjang: 'Perpanjangan',
  koleksi_baru: 'Koleksi Baru',
  koleksi_ubah: 'Perubahan Stok',
  koleksi_hapus: 'Hapus Koleksi',
  email_terkirim: 'Email Pengingat',
  laporan_otomatis: 'Laporan Otomatis',
  member_baru: 'Anggota Baru',
};

export function DashboardView({
  user,
  overview,
  loans,
  emailLogs,
  dailyTrend,
  onRenewLoan,
  onReturnLoan,
  onDispatchReminder,
  onSimulateDue,
  onNavigate,
  onSearchCatalog,
  onOpenAuth,
}: DashboardViewProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';
  const activeLoans = loans.filter((l) => l.status !== 'dikembalikan');
  const priorityLoans = activeLoans.filter(
    (l) => l.status === 'terlambat' || l.status === 'mendekati_jatuh_tempo'
  );
  const totalUserFines = activeLoans.reduce((sum, l) => sum + l.fineAmount, 0);

  async function runAction(id: string, fn: () => Promise<void>, successText: string) {
    setBusyId(id);
    setActionMsg(null);
    try {
      await fn();
      setActionMsg(successText);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Gagal menjalankan aksi.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Aesthetic Library Portal Hero */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xs p-6 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-[#0F2942]">
              {isAdmin
                ? 'Portal Admin · Dans Library'
                : user
                  ? `Portal Anggota · ${user.memberCode}`
                  : 'Menu Portal · Dans Library'}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
              {user
                ? `Selamat datang, ${user.name}`
                : 'Selamat Datang di Dans Library'}
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              {isAdmin
                ? 'Pantau peminjaman aktif, antrean jatuh tempo, log notifikasi email real-time, dan statistik koleksi.'
                : user
                  ? 'Kelola peminjaman buku online, perpanjang tenggat waktu, dan pantau pengingat jatuh tempo via email.'
                  : 'Akses peminjaman buku online, manajemen koleksi, dan pemantauan pengingat jatuh tempo real-time dalam satu ruang baca digital.'}
            </p>
          </div>

          {/* 4 Minimalist Quick Portal Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigate('magazines')}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-red-300 hover:bg-red-50/60"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
                  <Newspaper className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-red-700" />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                Majalah Jeep
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Edisi 4x4 &amp; otomotif
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-100/80"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2942] text-amber-300">
                  <BookOpen className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F2942]" />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                Katalog Koleksi
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                {overview.stats.totalTitles} judul tersedia
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('circulation')}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-amber-300 hover:bg-amber-50/60"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white">
                  <Clock className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-700" />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                Sirkulasi Aktif
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                {overview.stats.activeLoans} sedang dipinjam
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/60"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <Mail className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700" />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                Pengingat Email
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                {overview.stats.emailsSentToday} terkirim hari ini
              </p>
            </button>
          </div>
        </div>

        {/* Right Aesthetic Library Poster Card */}
        <div className="relative lg:col-span-4 min-h-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900">
          <LibraryArtwork
            variant="hall"
            alt="Interior Ruang Baca Dans Library"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white flex flex-col gap-3">
            <div>
              <p className="text-[11px] font-medium text-amber-300">
                Dans Library · Ruang Baca Modern
              </p>
              <p className="mt-0.5 font-display text-lg font-bold leading-snug">
                Koleksi Terkurasi &amp; Real-Time
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!user ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('member_login')}
                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0 transition-colors"
                  >
                    Masuk Member
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('member_register')}
                    className="rounded-xl bg-white/95 px-3.5 py-2 text-xs font-medium text-slate-900 hover:bg-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    Daftar Baru
                  </button>
                </>
              ) : isAdmin ? (
                <button
                  type="button"
                  disabled={busyId === 'scan-all'}
                  onClick={() =>
                    runAction(
                      'scan-all',
                      () => onDispatchReminder(),
                      'Pemindaian & pengiriman email pengingat selesai.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{busyId === 'scan-all' ? 'Memindai...' : 'Kirim Pengingat'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
                >
                  <span>Pinjam Buku Baru</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {actionMsg && (
        <div className="rounded-xl border border-slate-300 bg-white/90 px-4 py-2.5 text-xs text-slate-900">
          {actionMsg}
        </div>
      )}

      {/* Majalah Jeep & Otomotif 2-Column Editorial Board */}
      <JeepMagazineSection showHeader={true} onSearchInCatalog={onSearchCatalog} />

      {/* 4-Column KPI Strip */}
      {isAdmin || !user ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Koleksi & Eksemplar</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.stats.totalTitles}{' '}
              <span className="text-sm font-normal text-slate-500">
                judul · {overview.stats.totalCopies} eksemplar
              </span>
            </p>
            <p className="mt-2 text-xs text-emerald-700 tabular-nums">
              {overview.stats.availableCopies} eksemplar siap dipinjam
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Peminjaman Aktif</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.stats.activeLoans}
            </p>
            <p className="mt-2 text-xs text-slate-500 tabular-nums">
              {overview.stats.totalMembers} anggota terdaftar
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Perlu Perhatian Jatuh Tempo</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.stats.approachingDueLoans + overview.stats.overdueLoans}
            </p>
            <p className="mt-2 text-xs text-amber-700 tabular-nums">
              {overview.stats.approachingDueLoans} mendekati ·{' '}
              <span className="text-red-700 font-medium">
                {overview.stats.overdueLoans} terlambat
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Notifikasi Email Hari Ini</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.stats.emailsSentToday}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {overview.settings.autoEmailReminderEnabled
                ? `Auto-kirim aktif (H-${overview.settings.reminderLeadDays})`
                : 'Pengingat otomatis nonaktif'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Pinjaman Aktif Anda</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {activeLoans.length}
            </p>
            <p className="mt-2 text-xs text-slate-500 tabular-nums">
              Total riwayat: {loans.length} transaksi
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Mendekati / Terlambat</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {priorityLoans.length}
            </p>
            <p className="mt-2 text-xs text-amber-700">
              {priorityLoans.length > 0
                ? 'Segera perpanjang atau kembalikan'
                : 'Semua pinjaman aman tepat waktu'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Denda Berjalan</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrencyId(totalUserFines)}
            </p>
            <p className="mt-2 text-xs text-slate-500 tabular-nums">
              Tarif keterlambatan {formatCurrencyId(overview.settings.dailyFineRate)}/hari
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Email Pengingat Masuk</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {emailLogs.length}
            </p>
            <p className="mt-2 text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        </div>
      )}

      {/* Interactive Circulation Charts */}
      <CirculationCharts dailyTrend={dailyTrend} categoryStats={overview.categoryStats} />

      {/* Lower Split: Role Priority Panel + Real-Time Activity Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Admin Priority Due Queue OR Member Active Loans */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          {isAdmin ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Pemantauan Jatuh Tempo & Keterlambatan
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Transaksi aktif yang mendekati tenggat atau melewati jatuh tempo
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('circulation')}
                  className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
                >
                  Semua Sirkulasi
                </button>
              </div>

              {activeLoans.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Belum ada peminjaman aktif saat ini.
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500">
                        <th className="pb-2.5 font-medium">Peminjam & Buku</th>
                        <th className="pb-2.5 font-medium">Status Tenggat</th>
                        <th className="pb-2.5 font-medium text-right">Denda</th>
                        <th className="pb-2.5 font-medium text-right">Aksi Cepat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeLoans.slice(0, 6).map((loan) => {
                        const isOverdue = loan.status === 'terlambat';
                        const isApproaching = loan.status === 'mendekati_jatuh_tempo';
                        return (
                          <tr key={loan.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900 line-clamp-1">
                                {loan.bookTitle}
                              </p>
                              <p className="mt-0.5 text-slate-500">
                                {loan.memberName} · <span className="font-mono">{loan.memberEmail}</span>
                              </p>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 font-medium ${
                                  isOverdue
                                    ? 'text-red-700'
                                    : isApproaching
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                }`}
                              >
                                {isOverdue ? (
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                ) : isApproaching ? (
                                  <Clock className="h-3.5 w-3.5" />
                                ) : (
                                  <BookCheck className="h-3.5 w-3.5" />
                                )}
                                <span>{getDueCountdownLabel(loan.dueAt, loan.returnedAt)}</span>
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                              {formatCurrencyId(loan.fineAmount)}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyId === loan.id}
                                  onClick={() =>
                                    runAction(
                                      loan.id,
                                      () => onDispatchReminder(loan.id),
                                      `Email pengingat dikirim ke ${loan.memberEmail}.`
                                    )
                                  }
                                  title="Kirim email pengingat sekarang"
                                  className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                >
                                  Kirim Email
                                </button>
                                {!isOverdue && (
                                  <button
                                    type="button"
                                    disabled={busyId === `sim-${loan.id}`}
                                    onClick={() =>
                                      runAction(
                                        `sim-${loan.id}`,
                                        () => onSimulateDue(loan.id, 'approaching'),
                                        `Simulasi H-1 diaktifkan & email pengingat dipicu untuk ${loan.memberName}.`
                                      )
                                    }
                                    title="Uji pemicu jatuh tempo H-1 secara real-time"
                                    className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                                  >
                                    Uji H-1
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : user ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Peminjaman Aktif Anda
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Perpanjang masa pinjam atau selesaikan pengembalian secara online
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
                >
                  Cari Buku Lain
                </button>
              </div>

              {activeLoans.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-500">
                    Anda belum memiliki pinjaman buku aktif saat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="mt-3 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C]"
                  >
                    Jelajahi Katalog Koleksi
                  </button>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {activeLoans.map((loan) => (
                    <div
                      key={loan.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-slate-900 truncate">
                          {loan.bookTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                          Pinjam {formatDateId(loan.borrowedAt)} · Jatuh tempo{' '}
                          <strong className="text-slate-700">{formatDateId(loan.dueAt)}</strong> ·{' '}
                          <span
                            className={
                              loan.status === 'terlambat'
                                ? 'text-red-700 font-medium'
                                : loan.status === 'mendekati_jatuh_tempo'
                                  ? 'text-amber-700 font-medium'
                                  : 'text-emerald-700'
                            }
                          >
                            {getDueCountdownLabel(loan.dueAt, loan.returnedAt)}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={loan.renewCount >= 2 || busyId === `ren-${loan.id}`}
                          onClick={() =>
                            runAction(
                              `ren-${loan.id}`,
                              () => onRenewLoan(loan.id),
                              `Masa pinjam "${loan.bookTitle}" diperpanjang +7 hari.`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Perpanjang ({loan.renewCount}/2)</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `ret-${loan.id}`}
                          onClick={() =>
                            runAction(
                              `ret-${loan.id}`,
                              () => onReturnLoan(loan.id),
                              `Buku "${loan.bookTitle}" berhasil dikembalikan.`
                            )
                          }
                          className="rounded-xl bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#163A5C] disabled:opacity-50 whitespace-nowrap"
                        >
                          Kembalikan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full flex-col justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Akses Portal Member &amp; Admin
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Pilih jalur masuk sesuai peran untuk meminjam buku online, memantau jatuh tempo via email, atau mengelola koleksi.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                        <UserCheck className="h-4 w-4" />
                      </span>
                      <span>Portal Member</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Pinjam buku online, perpanjang tenggat, dan terima notifikasi H-2 &amp; H-1 langsung ke email Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('member_register')}
                      className="mt-3.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
                    >
                      Daftar / Masuk Member
                    </button>
                  </div>
                  <div className="sm:border-l sm:border-slate-100 sm:pl-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F2942] text-amber-300">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <span>Portal Admin Dans Library</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Kelola stok koleksi, pantau transaksi real-time, kirim pengingat email, dan unduh laporan otomatis.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('admin')}
                      className="mt-3.5 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors whitespace-nowrap"
                    >
                      Buka Portal Admin
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Real-Time Transaction Activity Stream */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Aktivitas Transaksi Real-Time
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Aliran peristiwa sirkulasi dan pengiriman email langsung
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#0F2942] tabular-nums">
              {overview.recentActivities.length} terbaru
            </span>
          </div>

          <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
            {overview.recentActivities.map((act) => (
              <div
                key={act.id}
                className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-medium text-[#0F2942]">
                    {ACTIVITY_LABELS[act.type]}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatDateTimeId(act.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-800">
                  <strong className="font-medium">{act.actorName}</strong> — {act.description}
                </p>
                {act.targetTitle && (
                  <p className="mt-0.5 text-xs text-slate-500 truncate">
                    Buku: {act.targetTitle}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
