"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, Loader2 } from "lucide-react";

export default function DeleteReportButton({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-2 text-xs">
      <AnimatePresence mode="wait">
        {confirming ? (
          <motion.span
            key="confirm"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-2 overflow-hidden"
          >
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-red-600 hover:text-red-700 font-medium flex items-center gap-1 whitespace-nowrap"
            >
              {deleting ? (
                <Loader2 size={12} className="animate-spin" />
              ) : null}
              {deleting ? "Deleting…" : "Confirm delete"}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-gray-400 hover:text-gray-600 whitespace-nowrap"
            >
              Cancel
            </button>
          </motion.span>
        ) : (
          <motion.button
            key="delete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(true)}
            className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <Trash2 size={12} />
            Delete
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
