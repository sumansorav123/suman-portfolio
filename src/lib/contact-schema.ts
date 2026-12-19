import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name must be 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(254, "Email is too long."),
  organization: z.string().trim().max(120, "Organization must be 120 characters or fewer.").optional().default(""),
  inquiryType: z.enum([
    "Internship Opportunity",
    "Full-Time Job Opportunity",
    "Project Collaboration",
    "Freelance Inquiry",
    "Technical Discussion",
    "General Inquiry",
  ]),
  subject: z.string().trim().min(3, "Please add a subject.").max(160, "Subject must be 160 characters or fewer."),
  message: z.string().trim().min(20, "Message must be at least 20 characters.").max(5000, "Message must be 5,000 characters or fewer."),
  website: z.string().max(0).optional().default(""),
});

export type ContactFormValues = z.input<typeof contactSchema>;
