// components/ui/Toast.tsx
"use client";
import { useEffect, useState } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose?: () => void;
}

export default function Toast({ message, type = "success", onClose }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!visible) return null;

  const bg = type === "success" ? "bg-green-500" : "bg-red-500";
  return (
    <div className={`fixed top-4 right-4 px-4 py-2 rounded shadow ${bg} text-white`}>
      {message}
    </div>
  );
}
