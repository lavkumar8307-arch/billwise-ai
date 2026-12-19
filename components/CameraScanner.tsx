"use client";

import { useRef, useState } from "react";
import type { UiStrings } from "../lib/i18n";

export type AttachmentKind = "bill" | "meter" | "prior_bill";

export interface UploadedAttachment {
  kind: AttachmentKind;
  mimeType: string;
  base64Data: string;
  fileName: string;
}

interface CameraScannerProps {
  strings: UiStrings;
  attachments: Partial<Record<AttachmentKind, UploadedAttachment>>;
  onChange: (kind: AttachmentKind, file: UploadedAttachment | null) => void;
}

const SLOTS: {
  kind: AttachmentKind;
  labelKey: keyof UiStrings;
  hint: string;
  required?: boolean;
  accept: string;
}[] = [
  {
    kind: "bill",
    labelKey: "uploadBillLabel",
    hint: "PDF, JPG or PNG of your latest bill",
    required: true,
    accept: "image/*,application/pdf",
  },
  {
    kind: "meter",
    labelKey: "uploadMeterLabel",
    hint: "Clear photo showing meter digits & serial",
    accept: "image/*",
  },
  {
    kind: "prior_bill",
    labelKey: "uploadPriorLabel",
    hint: "Last month's bill for spike comparison",
    accept: "image/*,application/pdf",
  },
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = res.indexOf(",");
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function CameraScanner({
  strings,
  attachments,
  onChange,
}: CameraScannerProps) {
  const [cameraTarget, setCameraTarget] = useState<AttachmentKind | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  async function handleFileSelect(kind: AttachmentKind, fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    const base64Data = await fileToBase64(file);
    onChange(kind, {
      kind,
      mimeType: file.type || "image/jpeg",
      base64Data,
      fileName: file.name,
    });
  }

  async function openCamera(kind: AttachmentKind) {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraTarget(kind);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError("Camera unavailable. Please upload a photo or PDF file instead.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraTarget(null);
  }

  function captureFrame() {
    if (!videoRef.current || !cameraTarget) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const base64Data = dataUrl.slice(dataUrl.indexOf(",") + 1);
    onChange(cameraTarget, {
      kind: cameraTarget,
      mimeType: "image/jpeg",
      base64Data,
      fileName: `${cameraTarget}-capture.jpg`,
    });
    stopCamera();
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3.5 sm:grid-cols-3">
        {SLOTS.map((slot) => {
          const current = attachments[slot.kind];
          const isImage = current?.mimeType.startsWith("image/");
          return (
            <div
              key={slot.kind}
              className={`flex flex-col justify-between rounded-3xl border border-dashed p-5 transition-all ${
                current
                  ? "border-emerald-300 bg-emerald-50/30"
                  : "border-[var(--line)] bg-[var(--bg)] hover:border-slate-400"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[var(--text)]">
                    {strings[slot.labelKey]}
                  </p>
                  {slot.required && (
                    <span className="rounded-full bg-[var(--ink-btn)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-btn-text)]">
                      Required
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[var(--muted)]">{slot.hint}</p>

                {current ? (
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white p-2">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`data:${current.mimeType};base64,${current.base64Data}`}
                        alt={current.fileName}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-[10px] font-bold text-rose-700">
                        PDF
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {current.fileName}
                      </p>
                      <p className="text-[10px] font-medium text-emerald-700">
                        Ready for scan
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] italic text-slate-400">
                    {strings.noFileSelected}
                  </p>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] shadow-2xs transition hover:bg-[var(--badge-bg)]">
                  Upload File
                  <input
                    type="file"
                    accept={slot.accept}
                    className="hidden"
                    onChange={(e) => void handleFileSelect(slot.kind, e.target.files)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void openCamera(slot.kind)}
                  className="min-h-[40px] rounded-full bg-[var(--ink-btn)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-btn-text)] transition hover:opacity-90"
                >
                  {strings.cameraBtn}
                </button>
                {current && (
                  <button
                    type="button"
                    onClick={() => onChange(slot.kind, null)}
                    className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {cameraError && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {cameraError}
        </p>
      )}

      {cameraTarget && (
        <div className="rounded-2xl border border-slate-300 bg-slate-900 p-4 text-white shadow-lg">
          <video
            ref={videoRef}
            playsInline
            muted
            className="max-h-64 w-full rounded-xl object-contain"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-xl bg-slate-700 px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-600"
            >
              {strings.cancelBtn}
            </button>
            <button
              type="button"
              onClick={captureFrame}
              className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold hover:bg-indigo-500"
            >
              {strings.captureBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
