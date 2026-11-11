import { z } from "zod";

const phoneNumberSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required.")
  .max(24, "Phone number must be 24 characters or fewer.")
  .regex(/^[+0-9().\-\s]+$/, "Enter a valid phone number.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }, "Enter a phone number with 8 to 15 digits.");

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(100, "Full name must be 100 characters or fewer."),
  age: z
    .string()
    .trim()
    .min(1, "Age is required.")
    .regex(/^\d+$/, "Age must be a whole number.")
    .transform(Number)
    .pipe(z.number().int().min(1, "Age must be at least 1.").max(120, "Age must be 120 or less.")),
  gender: z.enum(["Male", "Female", "Other", "Prefer not to say"], { message: "Select a gender option." }),
  phoneNumber: phoneNumberSchema,
  secondaryPhoneNumber: phoneNumberSchema,
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], { message: "Select a blood group." }),
  medicalConditions: z.string().trim().max(500, "Medical conditions must be 500 characters or fewer."),
});

export type ProfileFormValues = z.input<typeof profileFormSchema>;