"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export const DEFAULT_FAQS: FaqItem[] = [
  {
    q: "What is Promptly?",
    a: "Promptly (OS7 × Promptly) is an independent AI photography and video prompt discovery platform developed by OS7. Every entry pairs a tested visual preview with copy-ready prompts and usage guidance."
  },
  {
    q: "How do I use a prompt with my own photo?",
    a: "Browse or search for a visual aesthetic, copy the complete prompt in one tap, open ChatGPT, Gemini, or your preferred AI tool, upload your reference image, paste the prompt, and generate."
  },
  {
    q: "Do these prompts work in ChatGPT and Gemini?",
    a: "Yes. Photography prompts are crafted for ChatGPT image generation and Gemini image workflows, while AI Video entries are engineered for 9:16 image-to-video models."
  },
  {
    q: "Why do results sometimes vary between generations?",
    a: "Outputs depend on the AI model version and the lighting, angle, and clarity of your uploaded reference photograph. Evenly lit, sharp source images retain facial identity best."
  },
  {
    q: "Are the prompts free to copy and customize?",
    a: "Yes. All published prompts, specifications, and usage notes on Promptly are free to browse, copy, save locally, and adapt for your creative projects."
  },
  {
    q: "Can I request a specific visual style or prompt?",
    a: "Yes. Visit the Contact page to request a photography aesthetic, lighting style, or AI video workflow for upcoming Promptly editions."
  }
];

export function FaqAccordion({ items = DEFAULT_FAQS }: { items?: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E8E3DD] rounded-[16px] border border-[#E8E3DD] bg-white px-5 shadow-[0_4px_16px_rgba(32,32,32,0.03)] sm:px-7">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="py-2">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[52px] w-full items-center justify-between gap-4 py-2 text-left"
            >
              <span className="text-[15px] font-bold text-[#202020] sm:text-[16px]">
                {item.q}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                  isOpen
                    ? "border-[#C65D25] bg-[#C65D25] text-white"
                    : "border-[#E8E3DD] bg-[#FAF8F5] text-[#202020]"
                }`}
              >
                {isOpen ? (
                  <Minus className="h-3.5 w-3.5" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </span>
            </button>
            {isOpen && (
              <p className="pb-4 pr-8 text-[14px] leading-[1.65] text-[#716A63]">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
