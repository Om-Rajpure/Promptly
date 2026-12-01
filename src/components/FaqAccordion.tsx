"use client";

import { useState } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

export const DEFAULT_FAQS: FaqItem[] = [
  {
    q: "What is Promptly?",
    a: "Promptly (OS7 × promptly) is an independent AI photography and video prompt library pairing curated visual examples with copy-ready prompts."
  },
  {
    q: "How do I use a prompt?",
    a: "Explore the gallery, open any prompt detail page, tap Copy Prompt, and paste it directly into ChatGPT, Gemini, or your preferred AI image or video tool."
  },
  {
    q: "Can I use these prompts with ChatGPT?",
    a: "Yes. Photo-editing prompts are written for ChatGPT image generation—upload your reference photograph first, then paste the complete prompt."
  },
  {
    q: "Can I use prompts with Gemini?",
    a: "Yes. Both image and image-to-video prompts can be used in Gemini or compatible creative models; exact output depends on the model and source image."
  },
  {
    q: "Do prompts work with every photograph?",
    a: "Results depend on the AI model and the photograph you upload. Sharp, evenly lit portraits with natural framing produce the strongest facial identity retention."
  },
  {
    q: "Are the prompts free?",
    a: "Yes. Every published prompt and usage instruction on Promptly is free for visitors to browse, copy, and experiment with."
  },
  {
    q: "Can I use these prompts for AI videos?",
    a: "Yes. Prompts in the AI Video category are written specifically for 9:16 image-to-video workflows with subtle, natural motion and stable lighting."
  }
];

export function FaqAccordion({ items = DEFAULT_FAQS }: { items?: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-[820px] divide-y divide-[#414141] border-y border-[#414141]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="py-1.5">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[44px] w-full items-center justify-between gap-4 py-2 text-left"
            >
              <span className="text-[14px] font-medium text-[#F4F4F4] sm:text-[15px]">
                {item.q}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 font-mono text-base text-[#C65D25]"
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <p className="pb-3 pr-6 text-[13.5px] leading-[1.6] text-[#A5A5A5]">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
