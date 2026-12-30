"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import InputField from "@/components/forms/InputField";
import SelectField from "@/components/forms/SelectField";
import {
  INVESTMENT_GOALS,
  PREFERRED_INDUSTRIES,
  RISK_TOLERANCE_OPTIONS,
} from "@/lib/constants";
import { CountrySelectField } from "@/components/forms/CountrySelectField";
import FooterLink from "@/components/forms/FooterLink";
import { signUpWithEmail } from "@/lib/actions/auth.actions";
import { sendEmailOtp, verifyEmailOtp } from "@/lib/actions/otp.actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";

const SignUp = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      country: "US",
      investmentGoals: "Growth",
      riskTolerance: "Medium",
      preferredIndustry: "Technology",
    },
    mode: "onTouched",
  });

  const emailValue = watch("email");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const isCurrentEmailVerified =
    otpVerified &&
    verifiedEmail.toLowerCase() === (emailValue || "").trim().toLowerCase();

  const handleSendOtp = async () => {
    const email = (emailValue || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address first.");
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendEmailOtp(email, "signup");
      if (res.success) {
        setOtpSent(true);
        setOtpVerified(false);
        toast.success(res.message);
      } else {
        toast.error(res.error || "Failed to send OTP.");
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const email = (emailValue || "").trim();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      toast.error("Please enter the 6-digit code sent to your email.");
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await verifyEmailOtp(email, otpCode.trim(), "signup");
      if (res.success) {
        setOtpVerified(true);
        setVerifiedEmail(email);
        toast.success("Email verified! You can now create your account.");
      } else {
        toast.error(res.error || "Invalid verification code.");
      }
    } finally {
      setVerifyingOtp(false);
    }
  };

  const onSubmit = async (data: SignUpFormData) => {
    if (!isCurrentEmailVerified) {
      toast.error("Email verification required", {
        description: "Please verify your email address with the OTP code first.",
      });
      return;
    }

    try {
      const result = await signUpWithEmail(data);

      if (result.success) {
        toast.success("Account created successfully!");
        router.push("/");
      } else {
        toast.error("Sign up failed", {
          description: result.error || "Could not create account.",
        });
      }
    } catch (e) {
      toast.error("Sign up failed.", {
        description: e instanceof Error ? e.message : "Account creation failed",
      });
    }
  };

  return (
    <>
      <h1 className="form-title">Sign Up &amp; Personalize</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          name="fullName"
          label="Full Name"
          placeholder="John Doe"
          register={register}
          error={errors.fullName}
          validation={{
            required: "Full name is required",
            minLength: {
              value: 2,
              message: "Name must be at least 2 characters",
            },
          }}
        />

        <div className="space-y-2.5">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <InputField
                name="email"
                label="Email"
                placeholder="johndoe@mail.com"
                register={register}
                error={errors.email}
                validation={{
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address",
                  },
                }}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleSendOtp}
              disabled={sendingOtp || isCurrentEmailVerified}
              className="h-12 shrink-0 px-4 cursor-pointer"
            >
              {sendingOtp ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isCurrentEmailVerified ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1 text-green-500" />
                  Verified
                </>
              ) : otpSent ? (
                "Resend"
              ) : (
                "Send OTP"
              )}
            </Button>
          </div>

          {otpSent && !isCurrentEmailVerified && (
            <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
              <Label htmlFor="signup-otp" className="text-xs text-muted-foreground">
                Enter the 6-digit code sent to your email
              </Label>
              <div className="flex gap-2">
                <Input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="tracking-widest font-mono text-center"
                />
                <Button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={verifyingOtp || otpCode.length !== 6}
                  className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer shrink-0"
                >
                  {verifyingOtp ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Verify"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        <InputField
          name="password"
          label="Password"
          type="password"
          showPasswordToggle
          placeholder="Enter a Strong Password"
          register={register}
          error={errors.password}
          validation={{
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
          }}
        />

        <CountrySelectField
          name="country"
          label="Country"
          control={
            control as unknown as import("react-hook-form").Control<
              Record<string, unknown>
            >
          }
          error={errors.country}
          required
        />

        <SelectField
          name="investmentGoals"
          label="Investment Goals"
          placeholder="Select your investment goal"
          options={INVESTMENT_GOALS}
          control={control}
          error={errors.investmentGoals}
          required
        />

        <SelectField
          name="riskTolerance"
          label="Risk Tolerance"
          placeholder="Select your risk level"
          options={RISK_TOLERANCE_OPTIONS}
          control={control}
          error={errors.riskTolerance}
          required
        />

        <SelectField
          name="preferredIndustry"
          label="Preferred Industry"
          placeholder="Select your preferred industry"
          options={PREFERRED_INDUSTRIES}
          control={control}
          error={errors.preferredIndustry}
          required
        />

        <Button
          type="submit"
          disabled={isSubmitting || !isCurrentEmailVerified}
          className="yellow-btn w-full mt-5"
        >
          {isSubmitting ? "Creating Account" : "Start Your Investing Journey"}
        </Button>

        <FooterLink
          text="Already have an account?"
          linkText="Sign in"
          href="/sign-in"
        />
      </form>
    </>
  );
};

export default SignUp;
