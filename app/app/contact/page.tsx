import type { Metadata } from "next";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact form" };

export default function ContactPage() {
  return (
    <div className="max-w-xl">
      <div className="page-header">
        <h1>Contact form</h1>
      </div>
      <ContactForm />
    </div>
  );
}
