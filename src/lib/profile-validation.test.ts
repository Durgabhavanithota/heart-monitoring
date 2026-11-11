import assert from "node:assert/strict";
import { describe, test } from "node:test";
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
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.age, 34);
  });

  test("rejects ages outside the allowed 1–120 range", () => {
    assert.equal(profileFormSchema.safeParse({ ...validProfile, age: "121" }).success, false);
  });

  test("requires a valid secondary phone number", () => {
    assert.equal(profileFormSchema.safeParse({ ...validProfile, secondaryPhoneNumber: "" }).success, false);
    assert.equal(profileFormSchema.safeParse({ ...validProfile, secondaryPhoneNumber: "abc1234567" }).success, false);
  });

  test("accepts only the supported gender and blood-group choices", () => {
    assert.equal(profileFormSchema.safeParse({ ...validProfile, gender: "Not listed" }).success, false);
    assert.equal(profileFormSchema.safeParse({ ...validProfile, bloodGroup: "C+" }).success, false);
  });
});