
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function WhatsAppButton() {
  const [whatsapp, setWhatsapp] = useState("");

  useEffect(() => {
    async function loadWhatsApp() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("site_settings")
        .select("whatsapp")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Error loading WhatsApp number:", error);
        return;
      }

      if (data?.whatsapp) {
        setWhatsapp(data.whatsapp);
      }
    }

    loadWhatsApp();
  }, []);

  const phoneNumber = whatsapp.replace(/\D/g, "").replace(/^0/, "234");

  if (!phoneNumber) return null;

  return (
    <a
      href={`https://wa.me/${phoneNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-all duration-300 hover:scale-110 hover:bg-[#1DA851] md:bottom-8 md:right-8"
    >
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        className="h-8 w-8"
        aria-hidden="true"
      >
        <path d="M16 .8C7.6.8.8 7.5.8 15.9c0 2.7.7 5.3 2 7.6L.7 31.2l7.9-2.1a15.2 15.2 0 0 0 7.4 1.9h.1c8.4 0 15.2-6.8 15.2-15.2C31.3 7.5 24.4.8 16 .8Zm0 27.6c-2.3 0-4.5-.6-6.4-1.8l-.5-.3-4.7 1.2 1.3-4.6-.3-.5a12.5 12.5 0 1 1 10.6 6Zm6.9-9.4c-.4-.2-2.2-1.1-2.6-1.2-.3-.1-.6-.2-.8.2-.3.4-1 1.2-1.2 1.4-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7c.2-.2.2-.4.3-.6.1-.2 0-.5 0-.7-.1-.2-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.5-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.8 5.2.8.3 1.4.5 1.9.7.8.2 1.5.2 2 .1.6-.1 2.2-.9 2.5-1.7.3-.8.3-1.5.2-1.7-.1-.2-.4-.3-.8-.5Z" />
      </svg>
    </a>
  );
}
