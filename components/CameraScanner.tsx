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

const SLOTS: { kind: AttachmentKind; labelKey: keyof UiStrings; accept: string }[] = [
  { kind: "bill", labelKey: "uploadBillLabel", accept: "image/*,application/pdf" },
  { kind: "meter", labelKey: "uploadMeterLabel", accept: "image/*" },
  { kind: "prior_bill", labelKey: "uploadPriorLabel", accept: "image/*,application/pdf" },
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
      <div className="grid gap-3 sm:grid-cols-3">
        {SLOTS.map((slot) => {
          const current = attachments[slot.kind];
          return (
            <div
              key={slot.kind}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3"
            >
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  {strings[slot.labelKey]}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {current ? current.fileName : strings.noFileSelected}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                  Upload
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
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  {strings.cameraBtn}
                </button>
                {current && (
                  <button
                    type="button"
                    onClick={() => onChange(slot.kind, null)}
                    className="rounded-lg px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {cameraError && (
        <p className="text-xs font-medium text-amber-700">{cameraError}</p>
      )}

      {cameraTarget && (
        <div className="rounded-xl border border-slate-300 bg-slate-900 p-3 text-white">
          <video
            ref={videoRef}
            playsInline
            muted
            className="max-h-64 w-full rounded-lg object-contain"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-600"
            >
              {strings.cancelBtn}
            </button>
            <button
              type="button"
              onClick={captureFrame}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium hover:bg-indigo-500"
            >
              {strings.captureBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
