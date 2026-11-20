import { describe, expect, it } from "vitest";

import { contactSchema, highlightSchema, portfolioProfileSchema } from "@/lib/portfolio-validation";

describe("portfolio input validation", () => {
  it("accepts an honest message with the requested contact fields", () => {
    expect(contactSchema.safeParse({
      name: "A recruiter",
      email: "recruiter@example.com",
      subject: "AI internship",
      message: "I would like to discuss an internship opportunity.",
    }).success).toBe(true);
  });

  it("rejects whitespace-only messages", () => {
    expect(contactSchema.safeParse({
      name: "A recruiter",
      email: "recruiter@example.com",
      subject: "AI internship",
      message: "   ",
    }).success).toBe(false);
  });

  it("rejects invalid email addresses in contact messages", () => {
    expect(contactSchema.safeParse({
      name: "A recruiter",
      email: "not-an-email",
      subject: "AI internship",
      message: "I would like to discuss an internship opportunity.",
    }).success).toBe(false);
  });

  it("enforces the 2,000-character contact message limit", () => {
    expect(contactSchema.safeParse({
      name: "A recruiter",
      email: "recruiter@example.com",
      subject: "AI internship",
      message: "a".repeat(2001),
    }).success).toBe(false);
  });

  it("rejects non-HTTPS public profile links", () => {
    expect(portfolioProfileSchema.safeParse({
      name: "PRABAVATHI M",
      year: "",
      email: "",
      linkedin: "javascript:alert(1)",
      github: "",
      about: "A computer science student interested in responsible AI.",
      portrait: "",
    }).success).toBe(false);
  });

  it("accepts only the real milestone categories shown in the form", () => {
    expect(highlightSchema.safeParse({
      id: "honest-milestone",
      category: "NPTEL course",
      title: "A course I have actually completed",
      description: "A personal milestone.",
    }).success).toBe(true);

    expect(highlightSchema.safeParse({
      id: "invented-milestone",
      category: "Guaranteed award",
      title: "Made up award",
      description: "",
    }).success).toBe(false);
  });
});