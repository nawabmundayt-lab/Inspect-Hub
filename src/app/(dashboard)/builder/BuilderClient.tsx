"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Toaster, toast } from "sonner";

export default function BuilderClient() {
  const searchParams = useSearchParams();
  const reportId = searchParams.get("id");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const currentReportId = useRef<string | null>(reportId);

  const sendToBuilder = useCallback((msg: object) => {
    iframeRef.current?.contentWindow?.postMessage(msg, "*");
  }, []);

  const loadReport = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/reports/${id}`);
      if (!res.ok) return;
      const report = await res.json();
      sendToBuilder({ type: "LOAD_REPORT", data: report.report_json });
    },
    [sendToBuilder],
  );

  const saveReport = useCallback(async (data: object) => {
    const promise = fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: currentReportId.current ?? undefined,
        reportData: data,
      }),
    }).then(async (res) => {
      if (!res.ok) throw new Error("Save failed");
      const result = await res.json();
      if (result.id && !currentReportId.current) {
        currentReportId.current = result.id;
        window.history.replaceState(null, "", `/builder?id=${result.id}`);
      }
      return result;
    });

    toast.promise(promise, {
      loading: "Saving to cloud…",
      success: "Report saved ✓",
      error: "Save failed — try again",
    });
  }, []);

  const uploadPhoto = useCallback(
    async ({ base64, slotId }: { base64: string; slotId: string }) => {
      try {
        const res = await fetch("/api/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64,
            reportId: currentReportId.current,
            slotId,
          }),
        });
        if (!res.ok) return;
        const { url } = await res.json();
        if (url) sendToBuilder({ type: "PHOTO_UPLOADED", slotId, url });
      } catch {
        // Non-fatal — photo already shown via base64 in iframe
      }
    },
    [sendToBuilder],
  );

  useEffect(() => {
    function handleMessage(e: MessageEvent) {
      const msg = e.data;
      if (!msg?.type) return;
      switch (msg.type) {
        case "BUILDER_READY":
          if (reportId) loadReport(reportId);
          break;
        case "SAVE_REPORT":
          saveReport(msg.data);
          break;
        case "UPLOAD_PHOTO":
          uploadPhoto({ base64: msg.base64, slotId: msg.slotId });
          break;
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [reportId, loadReport, saveReport, uploadPhoto]);

  return (
    <div className="relative w-full h-[calc(100vh-56px)]">
      <Toaster position="bottom-right" richColors closeButton />
      <iframe
        ref={iframeRef}
        src="/builder/index.html"
        className="w-full h-full border-0"
        title="Report Builder"
        allow="clipboard-write"
      />
    </div>
  );
}
