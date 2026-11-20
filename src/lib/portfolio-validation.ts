import { z } from "zod";

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(240, "Links must be 240 characters or fewer.")
  .refine((value) => value === "" || /^https:\/\//i.test(value), "Enter a complete HTTPS profile link.")
  .refine((value) => {
    if (!value) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid HTTPS profile link.");

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Add your name before sending your message.").max(100, "Your name must be 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(254, "Your email must be 254 characters or fewer."),
  subject: z.string().trim().min(1, "Add a subject to your message.").max(120, "Your subject must be 120 characters or fewer."),
  message: z.string().trim().min(1, "Write a short message before sending.").max(2000, "Your message must be 2,000 characters or fewer."),
});

export const portfolioProfileSchema = z.object({
  name: z.string().trim().min(1, "Your name is required.").max(100, "Your name must be 100 characters or fewer."),
  year: z.string().trim().max(60, "Your study year must be 60 characters or fewer."),
  email: z.string().trim().max(254, "Your email must be 254 characters or fewer.").refine((value) => !value || z.email().safeParse(value).success, "Enter a valid contact email."),
  linkedin: optionalHttpsUrl,
  github: optionalHttpsUrl,
  about: z.string().trim().max(600, "Your introduction must be 600 characters or fewer."),
  portrait: z.string().max(5_000_000, "Choose a smaller profile photo."),
});

export const projectSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1, "A project name is required.").max(120, "Project names must be 120 characters or fewer."),
  description: z.string().trim().min(1, "Add a short project description.").max(600, "Descriptions must be 600 characters or fewer."),
  technologies: z.array(z.string().trim().min(1).max(50)).max(8, "Add up to eight tools or technologies."),
  image: z.string().max(5_000_000, "Choose a smaller project image."),
});

export const highlightSchema = z.object({
  id: z.string().min(1).max(80),
  category: z.enum(["NPTEL course", "Technical workshop", "Certificate", "Achievement"]),
  title: z.string().trim().min(1, "A milestone name is required.").max(140, "Milestone names must be 140 characters or fewer."),
  description: z.string().trim().max(280, "Details must be 280 characters or fewer."),
});

export const certificateSchema = z
  .instanceof(File, { error: "Choose an image file." })
  .refine((file) => file.type.startsWith("image/"), "Choose an image file such as JPG, PNG, or WEBP.")
  .refine((file) => file.size > 0 && file.size <= 8 * 1024 * 1024, "Choose an image under 8 MB.");

export type ContactFormValues = z.infer<typeof contactSchema>;
export type SavedProject = z.infer<typeof projectSchema>;
export type SavedHighlight = z.infer<typeof highlightSchema>;