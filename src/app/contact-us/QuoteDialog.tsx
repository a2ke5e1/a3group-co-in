"use client";

import { submitQuote } from "@/actions/quote";
import SendIcon from "@material-symbols/svg-400/rounded/send.svg?react";
import {
  Button,
  Checkbox,
  Dialog,
  Option,
  Select,
  TextField,
} from "m3-expressive-react";
import { useState } from "react";

export interface QuoteDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuoteDialog({ isOpen, onClose }: QuoteDialogProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(event.currentTarget);
      const result = await submitQuote(formData);

      if (result.success) {
        setIsSubmitted(true);
      } else {
        alert(result.message || "Failed to submit quote request");
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("An error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      title="Get A Quote"
      style={
        {
          "--md-dialog-container-min-width": "min(800px, 90vw)",
        } as React.CSSProperties
      }
      actions={
        !isSubmitted ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="text" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              disabled={isLoading}
              startIcon={<SendIcon />}
              onClick={() => {
                const form = document.getElementById(
                  "quote-form",
                ) as HTMLFormElement | null;
                if (form) form.requestSubmit();
              }}
            >
              {isLoading ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        ) : (
          <Button onClick={handleClose}>Close</Button>
        )
      }
    >
      <p className="text-on-surface-variant text-body-medium">
        Fill out the form and we will contact you with a custom quote.
      </p>

      {isSubmitted ? (
        <div className="bg-primary-container text-on-primary-container mt-4 rounded-xl p-4">
          <p className="text-title-medium">Request submitted successfully</p>
          <p className="text-body-medium mt-1">
            Thanks. Our team will reach out to you soon.
          </p>
        </div>
      ) : (
        <form id="quote-form" className="mt-4 grid gap-6" onSubmit={handleSubmit}>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              variant="outlined"
              label="Full name"
              required
              name="fullName"
              placeholder="Your name"
            />
            <TextField
              variant="outlined"
              label="Email address"
              required
              type="email"
              name="email"
              placeholder="you@company.com"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Select
              variant="outlined"
              label="Project type"
              required
              name="projectType"
              defaultValue=""
            >
              <Option value="" disabled>
                Select type
              </Option>
              <Option value="android-app">Android app</Option>
              <Option value="ios-app">iOS app</Option>
              <Option value="web-app">Web app</Option>
              <Option value="dashboard">Admin dashboard</Option>
              <Option value="other">Other</Option>
            </Select>

            <Select
              variant="outlined"
              label="Estimated budget"
              name="budget"
              defaultValue=""
            >
              <Option value="" disabled>
                Select budget
              </Option>
              <Option value="under-50k">Under INR 50,000</Option>
              <Option value="50k-2l">INR 50,000 - 2,00,000</Option>
              <Option value="2l-10l">INR 2,00,000 - 10,00,000</Option>
              <Option value="above-10l">Above INR 10,00,000</Option>
            </Select>
          </div>

          <TextField
            variant="outlined"
            label="Project details"
            required
            name="details"
            multiline
            rows={5}
            placeholder="Describe your idea, required features, and timeline."
          />

          <div className="flex items-center gap-3">
            <Checkbox id="consent" name="consent" required />
            <label
              htmlFor="consent"
              className="text-on-surface-variant text-body-medium cursor-pointer"
            >
              I agree to be contacted regarding this quote request.
            </label>
          </div>
        </form>
      )}
    </Dialog>
  );
}
