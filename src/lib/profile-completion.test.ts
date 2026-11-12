import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isProfileComplete, type ProfileCompletionDetails } from "@/lib/profile-completion";

const completeProfile: ProfileCompletionDetails = {
  full_name: "Alex Morgan",
  age: 34,
  gender: "Prefer not to say",
  phone_number: "+1 (555) 123-4567",
  secondary_phone_number: "5551234568",
  blood_group: "O-",
  medical_conditions: null,
  email: "alex@example.com",
};

describe("profile completion", () => {
  test("accepts a profile with all required details", () => {
    assert.equal(isProfileComplete(completeProfile), true);
  });

  test("requires the account email and every required profile field", () => {
    assert.equal(isProfileComplete(null), false);
    assert.equal(isProfileComplete({ ...completeProfile, email: null }), false);
    assert.equal(isProfileComplete({ ...completeProfile, age: null }), false);
    assert.equal(isProfileComplete({ ...completeProfile, secondary_phone_number: null }), false);
  });

  test("rejects details that fail the shared profile validation rules", () => {
    assert.equal(isProfileComplete({ ...completeProfile, phone_number: "invalid" }), false);
    assert.equal(isProfileComplete({ ...completeProfile, gender: "Unknown" }), false);
  });
});