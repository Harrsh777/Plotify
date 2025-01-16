"use client";
import React, { useEffect, useState } from "react";
import { Trash, X } from "lucide-react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import Env from "@/config/Env";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { motion } from "framer-motion";

export default function DeleteHomebtn({ id }: { id: number }) {
  const router = useRouter();
  const supabaseClient = createClientComponentClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const closeModal = () => {
    // Don't allow dismissing the dialog mid-request
    if (isDeleting) return;
    setIsOpen(false);
    setErrorMessage(null);
  };

  // Close on Escape while the confirmation dialog is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setIsOpen(false);
        setErrorMessage(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isDeleting]);

  const isMissingTableError = (error: unknown): boolean => {
    if (!error || typeof error !== "object") return false;
    const maybeError = error as { code?: string; message?: string; details?: string };
    const text = `${maybeError.message || ""} ${maybeError.details || ""}`.toLowerCase();
    return maybeError.code === "42P01" || maybeError.code === "PGRST205" || text.includes("could not find the table");
  };

  const deleteHome = async () => {
    try {
      setIsDeleting(true);
      setErrorMessage(null);
      // Delete linked images only when this optional table exists.
      const { error: deleteImagesError } = await supabaseClient
        .from("home_images")
        .delete()
        .eq("home_id", id);
      if (deleteImagesError && !isMissingTableError(deleteImagesError)) {
        throw deleteImagesError;
      }

      const { error: deleteHomeError } = await supabaseClient.from("homes").delete().eq("id", id);
      if (deleteHomeError) {
        throw deleteHomeError;
      }
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      console.error('Error deleting home:', error);
      // Surface the failure to the user instead of failing silently
      setErrorMessage("We couldn't delete this home. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        size="icon"
        variant="destructive"
        onClick={() => setIsOpen(true)}
        aria-label="Delete home"
        title="Delete home"
      >
        <Trash />
      </Button>

      {/* Custom Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-home-title"
            aria-describedby="delete-home-description"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl overflow-hidden p-0 border-0 shadow-2xl bg-white mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-orange-50 opacity-80"></div>
              <div className="relative bg-white/90 backdrop-blur-lg">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                  <h2 id="delete-home-title" className="text-xl font-bold text-gray-800">Confirm Deletion</h2>
                  <button
                    onClick={closeModal}
                    disabled={isDeleting}
                    className="rounded-full p-2 hover:bg-gray-100 transition-all duration-200 disabled:opacity-50"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                  </button>
                </div>

                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Are you absolutely sure?
                    </h3>
                    <p id="delete-home-description" className="text-gray-600">
                      This action cannot be undone. This will permanently delete your
                      added home and remove your data from our servers.
                    </p>
                    {errorMessage && (
                      <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {errorMessage}
                      </p>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={closeModal}
                      className="flex-1"
                      disabled={isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={deleteHome}
                      className="flex-1"
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Deleting...
                        </>
                      ) : errorMessage ? (
                        'Try again'
                      ) : (
                        'Continue'
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
