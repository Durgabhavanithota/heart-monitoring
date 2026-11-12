import { profileFormSchema } from "@/lib/profile-validation";

export interface ProfileCompletionDetails {
  full_name: string | null;
  age: number | null;
  gender: string | null;
  phone_number: string | null;
  secondary_phone_number: string | null;
  blood_group: string | null;
  medical_conditions: string | null;
  email: string | null;
}

export function isProfileComplete(profile: ProfileCompletionDetails | null | undefined): boolean {
  if (!profile || !profile.email?.trim()) return false;

  return profileFormSchema.safeParse({
    fullName: profile.full_name ?? "",
    age: profile.age === null ? "" : String(profile.age),
    gender: profile.gender ?? "",
    phoneNumber: profile.phone_number ?? "",
    secondaryPhoneNumber: profile.secondary_phone_number ?? "",
    bloodGroup: profile.blood_group ?? "",
    medicalConditions: profile.medical_conditions ?? "",
  }).success;
}