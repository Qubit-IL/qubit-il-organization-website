"use server";

import { deliverContactMessage } from "@/lib/mail";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
  values?: { name: string; email: string; topic: string; message: string };
};

const TOPICS = ["General", "Join the community", "Membership & partnerships", "Leap launchpad", "Quantum Fellows", "Workshops & school lectures", "Ecosystem directory", "Press"];

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    topic: String(formData.get("topic") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "success", message: "Thanks! We'll be in touch soon." };
  }

  const errors: ContactState["errors"] = {};
  if (values.name.length < 2 || values.name.length > 100) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200)
    errors.email = "Please enter a valid email address.";
  if (!TOPICS.includes(values.topic)) errors.topic = "Please choose a topic.";
  if (values.message.length < 10) errors.message = "Please write at least a few words.";
  if (values.message.length > 5000) errors.message = "Please keep your message under 5,000 characters.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  }

  const { ok } = await deliverContactMessage(values);
  if (!ok) {
    return {
      status: "error",
      message: "Sorry, we couldn't send your message right now. Please email us directly.",
      values,
    };
  }
  return { status: "success", message: "Thanks! Your message has been sent — we'll get back to you soon." };
}
