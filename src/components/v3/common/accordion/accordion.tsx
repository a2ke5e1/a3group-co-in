"use client";

import React, { useState, ReactNode } from "react";
import KeyboardArrowDownIcon from "@material-symbols/svg-400/rounded/keyboard_arrow_down.svg?react";
import { cn } from "@/lib/utils";

export interface AccordionProps
  extends React.HTMLAttributes<HTMLButtonElement> {
  question: string;
  answer: ReactNode;
}

const Accordion = React.forwardRef<HTMLButtonElement, AccordionProps>(
  ({ question, answer, className, ...props }, ref) => {
    const [accordionOpen, setAccordionOpen] = useState<boolean>(false);
    return (
      <button
        ref={ref}
        className={cn(className, "bg-surface-container-low rounded-2xl p-4")}
        {...props}
        onClick={(e) => {
          e.preventDefault();
          setAccordionOpen(!accordionOpen);
        }}
        aria-expanded={accordionOpen}
        aria-controls={`accordion-text-01`}
      >
        <div className="text-on-surface-variant text-title-medium font-semibold flex w-full items-center justify-between py-2 text-left">
          <span>{question}</span>
          <KeyboardArrowDownIcon
            className={`h-6 w-6 shrink-0 origin-center rotate-0 transform transition duration-200 ease-out ${accordionOpen && "!rotate-180"}`}
          />
        </div>
        <div
          id={`accordion-text-01`}
          role="region"
          aria-labelledby={`accordion-title-01`}
          className={`grid overflow-hidden text-sm text-slate-600 transition-all duration-300 ease-in-out ${accordionOpen ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden">
            <div className="text-body-large text-start">{answer}</div>
          </div>
        </div>
      </button>
    );
  },
);

Accordion.displayName = "Accordian";

export { Accordion };
