"use client";

import React, { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  hideCloseButton?: boolean;
}

// Maps size props to actual Tailwind max-width classes
const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  "2xl": "max-w-4xl",
  "3xl": "max-w-6xl",
  full: "max-w-[95vw] h-[95vh]", // Leaves a tiny margin around the edges
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "md",
  icon,
  footer,
  hideCloseButton = false,
}: ModalProps) {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[9999]" onClose={onClose}>
        
        {/* 1. ANIMATED GLASSMORPHISM BACKDROP */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0 backdrop-blur-none"
          enterTo="opacity-100 backdrop-blur-sm"
          leave="ease-in duration-200"
          leaveFrom="opacity-100 backdrop-blur-sm"
          leaveTo="opacity-0 backdrop-blur-none"
        >
          <div className="fixed inset-0 bg-black/60 transition-all" />
        </Transition.Child>

        {/* 2. MODAL POSITIONING CONTAINER */}
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-6">
            
            {/* 3. THE ACTUAL MODAL PANEL WITH ZOOM/FADE IN */}
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95 translate-y-4"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100 translate-y-0"
              leaveTo="opacity-0 scale-95 translate-y-4"
            >
              <Dialog.Panel
                className={cn(
                  "w-full transform flex flex-col overflow-hidden rounded-3xl bg-white text-left align-middle shadow-2xl transition-all dark:bg-gray-900 border border-gray-100 dark:border-gray-800",
                  sizeClasses[size]
                )}
              >
                {/* --- HEADER --- */}
                {(title || !hideCloseButton) && (
                  <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-4">
                      {/* Optional Header Icon */}
                      {icon && (
                        <div className="text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 p-2.5 rounded-xl border border-blue-200 dark:border-blue-800/50">
                          {icon}
                        </div>
                      )}
                      <div>
                        {title && <Dialog.Title as="h3" className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{title}</Dialog.Title>}
                        {description && <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</Dialog.Description>}
                      </div>
                    </div>
                    {!hideCloseButton && (
                      <button
                        type="button"
                        className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-900 transition-colors dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white shadow-sm"
                        onClick={onClose}
                      >
                        <span className="sr-only">Close</span>
                        <X className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                )}

                {/* --- BODY --- */}
                <div className="px-6 py-6 overflow-y-auto custom-scrollbar">
                  {children}
                </div>

                {/* --- FOOTER (OPTIONAL) --- */}
                {footer && (
                  <div className="border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-800/30 flex justify-end gap-3 rounded-b-3xl">
                    {footer}
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}