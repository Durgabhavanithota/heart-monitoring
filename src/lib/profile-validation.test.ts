import { describe, expect, test } from "node:test";
import { profileFormSchema } from "@/lib/profile-validation";

const validProfile = {
  fullName: "Alex Morgan",
  age: "34",
  gender: "Prefer not to say",
  phoneNumber: "+1 (555) 123-4567",
  secondaryPhoneNumber: "5551234568",
  bloodGroup: "O-",
  medicalConditions: "",
};

describe("profile details validation", () => {
  test("accepts valid required details and converts age to a number", () => {
    const result = profileFormSchema.safeParse(validProfile);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.age).toBe(34);
  });

  test("rejects ages outside the allowed 1–120 range", () => {
    expect(profileFormSchema.safeParse({ ...validProfile, age: "121" }).success).toBe(false);
  });

  test("requires a valid secondary phone number", () => {
    expect(profileFormSchema.safeParse({ ...validProfile, secondaryPhoneNumber: "" }).success).toBe(false);
    expect(profileFormSchema.safeParse({ ...validProfile, secondaryPhoneNumber: "abc1234567" }).success).toBe(false);
  });

  test("accepts only the supported gender and blood-group choices", () => {
    expect(profileFormSchema.safeParse({ ...validProfile, gender: "Not listed" }).success).toBe(false);
    expect(profileFormSchema.safeParse({ ...validProfile, bloodGroup: "C+" }).success).toBe(false);
  });
});