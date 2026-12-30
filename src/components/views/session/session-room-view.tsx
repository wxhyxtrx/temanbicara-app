"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Shield, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabasePublic } from "@/lib/supabase/client";
import { notify } from "@/lib/toast";
import { bookingClient } from "@/services/booking.client";
import { useUserStore } from "@/store/user-store";
import { formatWibTime, getPatientReplyDeadline } from "@/lib/booking-utils";
import { useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { SessionRoomHeader } from "./session-room-header";
import { SessionComplaintBanner } from "./session-complaint-banner";
import { SessionChatInput } from "./session-chat-input";
import { SessionNotesPlaceholder } from "./session-notes-placeholder";
import { SessionReviewCard } from "./session-review-card";
import { SessionTipCard } from "./session-tip-card";
import { SessionModals } from "./session-modals";
import { SessionAudioPlayer } from "./session-audio-player";
import { SessionImagePreview } from "./session-image-preview";
import { CrisisReportModal } from "@/components/shared/molecules/crisis-report-modal";
import { CrisisSupportCard } from "@/components/shared/molecules/crisis-support-card";
import { crisisClient } from "@/services/crisis.client";
import { syncRealtimeAuth } from "@/lib/supabase/realtime-token";
import type {
  PatientBookingView,
  PsikologBookingView,
  SessionMessageEntity,
  SessionMessageView,
} from "@/types/booking";
import { LoadingState } from "@/components/shared/atoms/loading-state";
import { usePublicSettings } from "@/hooks/use-public-settings";

interface SessionRoomViewProps {
  bookingId: string;
  role: "pasien" | "psikolog";
}

export function SessionRoomView({ bookingId, role }: SessionRoomViewProps) {
  const { user: currentUser } = useUserStore();
  const { settings } = usePublicSettings();

  const [booking, setBooking] = useState<PatientBookingView | PsikologBookingView | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [messages, setMessages] = useState<SessionMessageView[]>([]);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(true);
  const [isChannelSubscribed, setIsChannelSubscribed] = useState<boolean>(false);

  // Input & sending state
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  // Action states & modals
  const [endSessionModalOpen, setEndSessionModalOpen] = useState<boolean>(false);
  const [isEndingSession, setIsEndingSession] = useState<boolean>(false);
  const [extensionModalOpen, setExtensionModalOpen] = useState<boolean>(false);
  const [isRequestingExtension, setIsRequestingExtension] = useState<boolean>(false);
  const [isRespondingExtension, setIsRespondingExtension] = useState<boolean>(false);
  const [insufficientCoinsError, setInsufficientCoinsError] = useState<string | null>(null);

  // Crisis reporting & support card states
  const [crisisReportModalOpen, setCrisisReportModalOpen] = useState<boolean>(false);
  const [isReportingCrisis, setIsReportingCrisis] = useState<boolean>(false);
  const [hasCrisisSupportRealtime, setHasCrisisSupportRealtime] = useState<boolean>(false);

  // UI layout & refs
  const [isNotesPanelOpen, setIsNotesPanelOpen] = useState<boolean>(true);
  // Di HP panel catatan menutupi chat, jadi mulai tertutup.
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setIsNotesPanelOpen(false);
  }, []);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const bookingRef = useRef(booking);
  bookingRef.current = booking;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const initialMessagesLoadedRef = useRef(false);

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  }, []);

  const fetchBooking = useCallback(async () => {
    try {
      const res = await bookingClient.getBookingDetail(bookingId);
      if (res.success && res.data) {
        setBooking(res.data);
      }
    } catch (err: unknown) {
      if (!bookingRef.current) {
        setLoadError(err instanceof Error ? err.message : "Gagal memuat detail sesi");
      } else {
        console.error("Gagal memperbarui status booking:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await bookingClient.getSessionMessages(bookingId);
      if (res.success && Array.isArray(res.data)) {
        const prevMessages = messagesRef.current;
        const existingIds = new Set(prevMessages.map((m) => m.id));
        const hasNew = res.data.some((m) => !existingIds.has(m.id));

        setMessages((prev) => {
          const map = new Map<string, SessionMessageView>();
          for (const m of prev) map.set(m.id, m);
          let changed = false;
          for (const m of res.data) {
            if (!map.has(m.id)) {
              changed = true;
            }
            map.set(m.id, m);
          }
          if (!changed && map.size === prev.length) return prev;
          return Array.from(map.values()).sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        });

        if (hasNew && initialMessagesLoadedRef.current) {
          setTimeout(() => scrollToBottom(true), 80);
          fetchBooking();
        }
      }
    } catch (err: unknown) {
      console.error("Gagal memuat pesan sesi:", err);
    } finally {
      setLoadingMessages(false);
      initialMessagesLoadedRef.current = true;
    }
  }, [bookingId, fetchBooking, scrollToBottom]);

  useEffect(() => {
    fetchBooking();
    fetchMessages();
  }, [fetchBooking, fetchMessages]);

  useEffect(() => {
    if (!loadingMessages) {
      scrollToBottom(false);
    }
  }, [loadingMessages, scrollToBottom]);

  const isTerminalStatus =
    booking?.status === "completed" ||
    booking?.status === "auto_cancelled_late" ||
    booking?.status === "no_show" ||
    booking?.status === "cancelled_by_patient" ||
    booking?.status === "cancelled_by_psikolog";

  const isReadOnly = isTerminalStatus;

  // Polling status booking tiap 15 detik selama sesi aktif
  useEffect(() => {
    if (isTerminalStatus || !bookingId) return;

    const bookingPollInterval = setInterval(() => {
      fetchBooking();
    }, 15000);

    return () => clearInterval(bookingPollInterval);
  }, [isTerminalStatus, bookingId, fetchBooking]);

  // Realtime subscriber dengan helper sentral realtime-token
  useEffect(() => {
    if (!bookingId || !supabasePublic) return;

    let isMounted = true;
    let channel: ReturnType<typeof supabasePublic.channel> | null = null;
    let notifChannel: ReturnType<typeof supabasePublic.channel> | null = null;

    const setupRealtime = async () => {
      const token = await syncRealtimeAuth();
      if (!token) {
        if (isMounted) setIsChannelSubscribed(false);
        return;
      }

      if (!isMounted) return;

      const channelName = `session_room_${bookingId}`;
      const ch = supabasePublic
        .channel(channelName)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "session_messages",
            filter: `booking_id=eq.${bookingId}`,
          },
          (payload) => {
            const newRow = payload.new as SessionMessageEntity;
            setMessages((prev) => {
              if (prev.some((m) => m.id === newRow.id)) return prev;

              const currentBooking = bookingRef.current;
              const isMine = newRow.sender_id === currentUser.id;
              const psikologId =
                role === "psikolog"
                  ? currentUser.id
                  : (currentBooking as PatientBookingView)?.psikolog_id;

              const isMsgFromPsikolog = newRow.sender_id === psikologId;
              const senderRole = isMsgFromPsikolog ? "psikolog" : "pasien";
              const senderName = isMsgFromPsikolog
                ? (currentBooking as PatientBookingView)?.psikolog?.nama_lengkap_gelar || "Psikolog"
                : currentBooking?.patient_display_name || "Pasien";

              const newMsgView: SessionMessageView = {
                id: newRow.id,
                booking_id: newRow.booking_id,
                sender_id: newRow.sender_id,
                sender_role: senderRole,
                sender_name: senderName,
                is_mine: isMine,
                kind: newRow.kind,
                body: newRow.body,
                media_path: newRow.media_path,
                duration_seconds: newRow.duration_seconds,
                created_at: newRow.created_at,
              };

              return [...prev, newMsgView];
            });

            setTimeout(() => scrollToBottom(true), 100);
            fetchBooking();
          }
        )
        .subscribe((status) => {
          if (!isMounted) return;
          if (status === "SUBSCRIBED") {
            setIsChannelSubscribed(true);
          } else if (
            status === "CHANNEL_ERROR" ||
            status === "TIMED_OUT" ||
            status === "CLOSED"
          ) {
            setIsChannelSubscribed(false);
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
              syncRealtimeAuth().catch(() => {});
            }
          }
        });

      channel = ch;

      // Realtime listener notifikasi krisis untuk pasien
      if (role === "pasien" && currentUser?.id) {
        const notifChannelName = `patient_booking_notifs_${currentUser.id}_${bookingId}`;
        notifChannel = supabasePublic
          .channel(notifChannelName)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "notifications",
              filter: `user_id=eq.${currentUser.id}`,
            },
            (payload) => {
              const newNotif = payload.new as { type?: string };
              if (newNotif?.type === "crisis_support") {
                setHasCrisisSupportRealtime(true);
                fetchBooking();
              }
            }
          )
          .subscribe();
      }
    };

    setupRealtime();

    return () => {
      isMounted = false;
      if (channel) {
        supabasePublic.removeChannel(channel);
      }
      if (notifChannel) {
        supabasePublic.removeChannel(notifChannel);
      }
    };
  }, [bookingId, currentUser.id, role, fetchBooking, scrollToBottom]);

  // Fallback polling pesan tiap 5 detik bila channel bukan SUBSCRIBED
  useEffect(() => {
    if (isChannelSubscribed || isTerminalStatus || !bookingId) return;

    const messagesPollInterval = setInterval(() => {
      fetchMessages();
    }, 5000);

    return () => clearInterval(messagesPollInterval);
  }, [isChannelSubscribed, isTerminalStatus, bookingId, fetchMessages]);

  // Send text message
  const handleSendText = async () => {
    const text = inputMessage.trim();
    if (!text || isSending || isReadOnly) return;

    try {
      setIsSending(true);
      setInputMessage("");
      const res = await bookingClient.sendSessionMessage(bookingId, {
        kind: "text",
        body: text,
      });

      if (res.success && res.data) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === res.data.id)) return prev;
          return [...prev, res.data];
        });
        setTimeout(() => scrollToBottom(true), 80);
        fetchBooking();
      }
    } catch (err: unknown) {
      notify.error("Gagal Mengirim Pesan", err instanceof Error ? err.message : "Terjadi kesalahan.");
      setInputMessage(text);
    } finally {
      setIsSending(false);
    }
  };

  // Select and send image
  const handleSelectImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isReadOnly) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      notify.error("Format Berkas Tidak Didukung", "Hanya format JPG, PNG, atau WebP yang diizinkan.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify.error("Ukuran Berkas Terlalu Besar", "Ukuran maksimal gambar adalah 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingImage(true);
      const presigned = await bookingClient.createSessionMediaUploadUrl(bookingId, {
        file_name: file.name,
        file_type: file.type,
        kind: "image",
      });

      await bookingClient.uploadMediaBinary(presigned.data.upload_url, file);

      const res = await bookingClient.sendSessionMessage(bookingId, {
        kind: "image",
        media_path: presigned.data.file_path,
        body: null,
      });

      if (res.success && res.data) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === res.data.id)) return prev;
          return [...prev, res.data];
        });
        setTimeout(() => scrollToBottom(true), 80);
        fetchBooking();
      }
      notify.success("Gambar Terkirim");
    } catch (err: unknown) {
      notify.error("Gagal Mengunggah Gambar", err instanceof Error ? err.message : "Terjadi kesalahan sistem.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  // Hook for Voice Note
  const {
    isRecording,
    recordSeconds,
    startRecording,
    cancelRecording,
    stopRecording,
  } = useVoiceRecorder({
    onRecorded: async (audioBlob, duration, mimeType) => {
      const ext = mimeType.includes("mp4") ? "mp4" : mimeType.includes("ogg") ? "ogg" : "webm";
      const fileName = `voice-${Date.now()}.${ext}`;

      const presigned = await bookingClient.createSessionMediaUploadUrl(bookingId, {
        file_name: fileName,
        file_type: mimeType,
        kind: "voice",
      });

      await bookingClient.uploadMediaBinary(presigned.data.upload_url, audioBlob);

      const res = await bookingClient.sendSessionMessage(bookingId, {
        kind: "voice",
        media_path: presigned.data.file_path,
        duration_seconds: duration,
      });

      if (res.success && res.data) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === res.data.id)) return prev;
          return [...prev, res.data];
        });
        setTimeout(() => scrollToBottom(true), 80);
        fetchBooking();
      }
      notify.success("Pesan Suara Terkirim");
    },
  });

  // Patient: Request Extension
  const handleRequestExtension = async () => {
    try {
      setIsRequestingExtension(true);
      await bookingClient.requestExtension(bookingId);
      setExtensionModalOpen(false);
      notify.success("Ekstensi Diajukan", "Permintaan perpanjangan 10 menit dikirim ke psikolog.");
      fetchBooking();
    } catch (err: unknown) {
      notify.error("Pengajuan Gagal", err instanceof Error ? err.message : "Tidak dapat mengajukan ekstensi.");
    } finally {
      setIsRequestingExtension(false);
    }
  };

  // Psychologist: Respond Extension
  const handleRespondExtension = async (approve: boolean) => {
    try {
      setIsRespondingExtension(true);
      setInsufficientCoinsError(null);
      const res = await bookingClient.respondExtension(bookingId, { approve });

      if (res.success) {
        if (res.data.result === "insufficient_coins") {
          setInsufficientCoinsError(
            "Saldo koin pasien tidak mencukupi untuk biaya perpanjangan sesi. Permintaan ekstensi otomatis dibatalkan sistem."
          );
          notify.error(
            "Saldo Koin Pasien Kurang",
            "Permintaan ekstensi otomatis ditolak karena saldo pasien tidak mencukupi."
          );
        } else if (res.data.result === "approved") {
          notify.success("Ekstensi Disetujui", "Sesi berhasil diperpanjang +10 menit.");
        } else {
          notify.info("Ekstensi Ditolak", "Permintaan ekstensi telah ditolak.");
        }
        fetchBooking();
      }
    } catch (err: unknown) {
      notify.error("Gagal Merespons Ekstensi", err instanceof Error ? err.message : "Kesalahan sistem.");
    } finally {
      setIsRespondingExtension(false);
    }
  };

  // Psychologist: End Session
  const handleEndSession = async () => {
    try {
      setIsEndingSession(true);
      const res = await bookingClient.endSession(bookingId);
      setEndSessionModalOpen(false);
      notify.success(
        "Sesi Selesai",
        res.data.status === "no_show"
          ? "Sesi ditutup dan dicatat sebagai pasien tidak hadir."
          : "Sesi konseling berhasil diakhiri."
      );
      fetchBooking();
    } catch (err: unknown) {
      notify.error("Gagal Mengakhiri Sesi", err instanceof Error ? err.message : "Kesalahan sistem.");
    } finally {
      setIsEndingSession(false);
    }
  };

  // Psychologist: Report Crisis
  const handleReportCrisis = async (note?: string) => {
    try {
      setIsReportingCrisis(true);
      const res = await crisisClient.reportBookingCrisis(bookingId, note);
      if (res.success) {
        notify.success(
          "Laporan Krisis Terkirim",
          res.message || "Laporan eskalasi krisis berhasil diteruskan ke tim Admin TemanBicara."
        );
        setCrisisReportModalOpen(false);
        fetchBooking();
      }
    } catch (err: unknown) {
      notify.error(
        "Gagal Mengirim Laporan Krisis",
        err instanceof Error ? err.message : "Terjadi kesalahan sistem saat melaporkan krisis."
      );
    } finally {
      setIsReportingCrisis(false);
    }
  };

  if (loading) {
    return (
      <LoadingState label="Menyiapkan ruang sesi konseling..." className="h-[calc(100dvh-7rem)] p-8" />
    );
  }

  if (loadError || !booking) {
    return (
      <div className="h-[calc(100dvh-7rem)] flex flex-col items-center justify-center p-8 text-center space-y-4 font-nunito max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 text-rose-600 flex items-center justify-center">
          <AlertCircle size={28} />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Ruang Sesi Tidak Ditemukan</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {loadError || "Data jadwal booking tidak dapat diakses atau Anda bukan peserta sesi ini."}
          </p>
        </div>
        <Link href={role === "psikolog" ? "/counselor/beranda" : "/patient/schedule"}>
          <Button variant="outline" size="sm" className="text-xs rounded-xl">
            Kembali ke Beranda
          </Button>
        </Link>
      </div>
    );
  }

  const patientBooking = role === "pasien" ? (booking as PatientBookingView) : null;
  const partnerName =
    role === "psikolog"
      ? booking.patient_display_name || "Pasien Anonim"
      : patientBooking?.psikolog?.nama_lengkap_gelar || "Psikolog Klinis";

  const replyDeadline =
    patientBooking && booking.status === "in_progress" && !messages.some((m) => m.is_mine)
      ? getPatientReplyDeadline(patientBooking, settings.patient_noshow.minutes)
      : null;

  const hasOpenCrisisAlert = Boolean((booking as PatientBookingView)?.has_open_crisis_alert);

  return (
    <div className="h-[calc(100dvh-7rem)] min-h-[420px] flex flex-col font-nunito bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <SessionRoomHeader
        role={role}
        booking={booking}
        isReadOnly={isReadOnly}
        partnerName={partnerName}
        isNotesPanelOpen={isNotesPanelOpen}
        onToggleNotesPanel={() => setIsNotesPanelOpen((prev) => !prev)}
        onRequestExtensionOpen={() => setExtensionModalOpen(true)}
        onEndSessionOpen={() => setEndSessionModalOpen(true)}
        onReportCrisisOpen={() => setCrisisReportModalOpen(true)}
      />

      <SessionComplaintBanner
        role={role}
        keluhan={booking.keluhan}
        extensionStatus={booking.extension_status}
        isReadOnly={isReadOnly}
        isRespondingExtension={isRespondingExtension}
        onRespondExtension={handleRespondExtension}
        insufficientCoinsError={insufficientCoinsError}
        onDismissCoinsError={() => setInsufficientCoinsError(null)}
      />

      {replyDeadline && (
        <div
          role="status"
          className="shrink-0 bg-amber-50 dark:bg-amber-950/80 border-b border-amber-300 dark:border-amber-800 px-4 py-2.5 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertCircle size={16} className="text-amber-600 shrink-0" />
          <span>
            <strong>Psikolog sudah menyapa.</strong> Kirim pesan sebelum pukul {formatWibTime(replyDeadline)}. Lewat dari
            itu, sesi ditutup sebagai tidak hadir dan koin tidak kembali.
          </span>
        </div>
      )}

      <div className="relative flex-1 min-h-0 flex overflow-hidden">
        {/* Kolom Chat */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900">
          {/* Kartu Bantuan Hotline Krisis (Pasien) */}
          {role === "pasien" && (hasOpenCrisisAlert || hasCrisisSupportRealtime) && (
            <div className="p-3 sm:p-4 pb-0 shrink-0 min-w-0">
              <CrisisSupportCard />
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            <div className="flex items-center justify-center my-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/80">
                <Shield size={12} className="text-teal-600 dark:text-teal-400" />
                <span>Privat — hanya bisa diakses peserta sesi</span>
              </div>
            </div>

            {booking.status === "completed" && role === "pasien" && (
              <div className="max-w-xl mx-auto w-full my-2 space-y-3">
                <SessionReviewCard
                  bookingId={bookingId}
                  endedAt={booking.ended_at}
                />
                <SessionTipCard
                  bookingId={bookingId}
                />
              </div>
            )}

            {loadingMessages ? (
              <LoadingState inline label="Memuat riwayat percakapan..." className="py-10" />
            ) : messages.length === 0 ? (
              <div className="py-12 text-center space-y-2 max-w-sm mx-auto">
                <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto">
                  <User size={22} />
                </div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Ruang Percakapan Siap</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-nunito">
                  {role === "psikolog"
                    ? "Sambut pasien dengan hangat untuk memulai sesi konsultasi klinis Anda."
                    : "Sampaikan keluhan dan perasaan Anda dengan leluasa. Ruang ini aman dan rahasia."}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.is_mine;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-baseline gap-1.5 mb-1 px-1">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {isMine ? "Anda" : msg.sender_name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatWibTime(msg.created_at)}
                      </span>
                    </div>

                    <div
                      className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed max-w-[85%] sm:max-w-[70%] break-words shadow-2xs ${
                        isMine
                          ? "bg-teal-600 text-white rounded-br-xs"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-xs border border-slate-200/80 dark:border-slate-700/80"
                      }`}
                    >
                      {msg.kind === "text" && (
                        <p className="whitespace-pre-wrap">{msg.body}</p>
                      )}

                      {msg.kind === "image" && msg.media_path && (
                        <SessionImagePreview
                          bookingId={bookingId}
                          mediaPath={msg.media_path}
                          caption={msg.body}
                          isMine={isMine}
                        />
                      )}

                      {msg.kind === "voice" && msg.media_path && (
                        <SessionAudioPlayer
                          bookingId={bookingId}
                          mediaPath={msg.media_path}
                          durationSeconds={msg.duration_seconds}
                          isMine={isMine}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            <div ref={messagesEndRef} />
          </div>

          <SessionChatInput
            isReadOnly={isReadOnly}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            isSending={isSending}
            uploadingImage={uploadingImage}
            isRecording={isRecording}
            recordSeconds={recordSeconds}
            onSendText={handleSendText}
            onSelectImage={handleSelectImage}
            onStartRecording={startRecording}
            onCancelRecording={cancelRecording}
            onStopAndSendVoiceNote={stopRecording}
          />
        </div>

        {/* Kolom Kanan: Catatan Klien (Khusus Psikolog) */}
        {role === "psikolog" && (
          <SessionNotesPlaceholder
            isOpen={isNotesPanelOpen}
            bookingId={bookingId}
            bookingStatus={booking.status}
            patientDisplayName={booking.patient_display_name}
            patientId={booking.patient_id}
          />
        )}
      </div>

      <SessionModals
        extensionModalOpen={extensionModalOpen}
        setExtensionModalOpen={setExtensionModalOpen}
        isRequestingExtension={isRequestingExtension}
        onRequestExtension={handleRequestExtension}
        extensionPriceCoins={booking?.extension_price_coins ?? null}
        endSessionModalOpen={endSessionModalOpen}
        setEndSessionModalOpen={setEndSessionModalOpen}
        isEndingSession={isEndingSession}
        onEndSession={handleEndSession}
        patientDisplayName={booking?.patient_display_name || "pasien"}
      />

      <CrisisReportModal
        open={crisisReportModalOpen}
        onOpenChange={setCrisisReportModalOpen}
        onSubmit={handleReportCrisis}
        isLoading={isReportingCrisis}
        targetName={booking?.patient_display_name || "Pasien"}
        role="psikolog"
      />
    </div>
  );
}
