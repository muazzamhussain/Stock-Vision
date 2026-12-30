"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bell,
  Check,
  KeyRound,
  Loader2,
  Mail,
  ShieldAlert,
  TrendingUp,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  changeUserPassword,
  deactivateMyAccount,
  markNotificationRead,
  updateMyEmailSubscription,
  updateProfileName,
} from "@/lib/actions/profile.actions";
import { changeEmailWithOtp, sendEmailOtp } from "@/lib/actions/otp.actions";

export interface ProfileSummaryData {
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string | null;
    blocked: boolean;
    blockedReason: string | null;
  };
  isSubscribed: boolean;
  stats: {
    watchlistCount: number;
    activeAlerts: number;
    triggeredAlerts: number;
    unreadNotifications: number;
  };
  notifications: Array<{
    _id: string;
    title: string;
    message: string;
    type: "info" | "warning" | "alert" | "announcement";
    read: boolean;
    createdAt: string;
  }>;
}

export function ProfileClient({ initialData }: { initialData: ProfileSummaryData }) {
  const router = useRouter();
  const [name, setName] = useState(initialData.user.name);
  const [savingName, setSavingName] = useState(false);

  const [currentEmail, setCurrentEmail] = useState(initialData.user.email);
  const [newEmail, setNewEmail] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [isSubscribed, setIsSubscribed] = useState(initialData.isSubscribed);
  const [savingEmail, setSavingEmail] = useState(false);

  const [notifications, setNotifications] = useState(initialData.notifications);

  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deactivateConfirmText, setDeactivateConfirmText] = useState("");
  const [deactivating, setDeactivating] = useState(false);

  const handleDeactivateAccount = async () => {
    if (deactivateConfirmText.trim().toUpperCase() !== "DEACTIVATE") {
      toast.error('Please type "DEACTIVATE" to confirm.');
      return;
    }
    setDeactivating(true);
    try {
      const res = await deactivateMyAccount();
      if (res.success) {
        toast.success("Your account has been deactivated.");
        setDeactivateOpen(false);
        router.push("/sign-in");
      } else {
        toast.error(res.error || "Could not deactivate account.");
      }
    } finally {
      setDeactivating(false);
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const res = await updateProfileName(name);
      if (res.success) {
        toast.success("Display name updated.");
      } else {
        toast.error(res.error || "Could not update name.");
      }
    } finally {
      setSavingName(false);
    }
  };

  const handleSendChangeEmailOtp = async () => {
    const trimmed = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Enter a valid new email address.");
      return;
    }
    setSendingEmailOtp(true);
    try {
      const res = await sendEmailOtp(trimmed, "change_email");
      if (res.success) {
        setEmailOtpSent(true);
        toast.success(res.message);
      } else {
        toast.error(res.error || "Could not send verification code.");
      }
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleConfirmChangeEmail = async () => {
    setVerifyingEmailOtp(true);
    try {
      const res = await changeEmailWithOtp(newEmail.trim(), emailOtpCode.trim());
      if (res.success) {
        setCurrentEmail(newEmail.trim().toLowerCase());
        setNewEmail("");
        setEmailOtpCode("");
        setEmailOtpSent(false);
        toast.success(res.message || "Email updated successfully.");
      } else {
        toast.error(("error" in res && res.error) || "Could not verify code.");
      }
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await changeUserPassword(currentPassword, newPassword);
      if (res.success) {
        toast.success("Password updated successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(res.error || "Could not change password.");
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleToggleSubscription = async () => {
    const next = !isSubscribed;
    setSavingEmail(true);
    try {
      const res = await updateMyEmailSubscription(next);
      if (res.success) {
        setIsSubscribed(next);
        toast.success(
          next
            ? "Subscribed to Stock Vision emails."
            : "Unsubscribed from Stock Vision emails.",
        );
      } else {
        toast.error(res.error || "Could not update email preferences.");
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    const res = await markNotificationRead(id);
    if (res.success) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header / Overview Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarFallback className="bg-yellow-500 text-gray-950 text-2xl font-bold">
              {(name || initialData.user.email)[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground truncate">
                {name || "Your Profile"}
              </h1>
              {initialData.user.blocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-600 dark:text-red-400">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Account Restricted
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">
              {initialData.user.email}
            </p>
            {initialData.user.createdAt && (
              <p className="mt-1 text-xs text-muted-foreground">
                Member since{" "}
                {new Date(initialData.user.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:shrink-0">
          <Link
            href="/watchlist"
            className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-center transition hover:bg-muted"
          >
            <p className="text-xl font-bold text-foreground">
              {initialData.stats.watchlistCount}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Watchlist
            </p>
          </Link>
          <Link
            href="/alerts"
            className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-center transition hover:bg-muted"
          >
            <p className="text-xl font-bold text-foreground">
              {initialData.stats.activeAlerts}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Active Alerts
            </p>
          </Link>
          <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-center">
            <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
              {unreadCount}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Unread
            </p>
          </div>
        </div>
      </div>

      {initialData.user.blocked && initialData.user.blockedReason && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
          <strong>Account Notice:</strong> {initialData.user.blockedReason}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Account Details Form */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border pb-4">
            <UserIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Account Details
              </h2>
              <p className="text-xs text-muted-foreground">
                Update your display name and review account info
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profileName">Display Name</Label>
              <Input
                id="profileName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={80}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profileEmail">Current Email Address</Label>
              <Input
                id="profileEmail"
                value={currentEmail}
                disabled
                className="opacity-70"
              />
            </div>

            <div className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3.5">
              <Label htmlFor="newProfileEmail" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Change Email (OTP Verified)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="newProfileEmail"
                  type="email"
                  placeholder="new@example.com"
                  value={newEmail}
                  onChange={(e) => {
                    setNewEmail(e.target.value);
                    if (emailOtpSent) setEmailOtpSent(false);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendChangeEmailOtp}
                  disabled={sendingEmailOtp || !newEmail.trim()}
                  className="shrink-0 cursor-pointer"
                >
                  {sendingEmailOtp ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : emailOtpSent ? (
                    "Resend"
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </div>
              {emailOtpSent && (
                <div className="flex gap-2 pt-1">
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={emailOtpCode}
                    onChange={(e) =>
                      setEmailOtpCode(
                        e.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    className="tracking-widest font-mono text-center"
                  />
                  <Button
                    type="button"
                    onClick={handleConfirmChangeEmail}
                    disabled={verifyingEmailOtp || emailOtpCode.length !== 6}
                    className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 shrink-0 cursor-pointer"
                  >
                    {verifyingEmailOtp ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Verify & Update"
                    )}
                  </Button>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={savingName}
              className="yellow-btn w-full sm:w-auto px-6"
            >
              {savingName ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border pb-4">
            <KeyRound className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Security &amp; Password
              </h2>
              <p className="text-xs text-muted-foreground">
                Keep your account protected with a strong password
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={savingPassword}
              variant="outline"
              className="w-full sm:w-auto px-6 cursor-pointer"
            >
              {savingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Password"
              )}
            </Button>
          </form>
        </section>

        {/* Email Preferences */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-4">
            <Mail className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Email Preferences
              </h2>
              <p className="text-xs text-muted-foreground">
                Manage daily news summaries and price alert emails
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Market Updates &amp; Alert Emails
              </p>
              <p className="text-xs text-muted-foreground">
                Status:{" "}
                <span
                  className={
                    isSubscribed
                      ? "text-green-600 dark:text-green-400 font-medium"
                      : "text-red-600 dark:text-red-400 font-medium"
                  }
                >
                  {isSubscribed ? "Subscribed" : "Unsubscribed"}
                </span>
              </p>
            </div>
            <Button
              type="button"
              variant={isSubscribed ? "outline" : "default"}
              onClick={handleToggleSubscription}
              disabled={savingEmail}
              className={
                isSubscribed
                  ? "cursor-pointer"
                  : "bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
              }
            >
              {savingEmail && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isSubscribed ? "Unsubscribe" : "Subscribe"}
            </Button>
          </div>
        </section>

        {/* Quick Links */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-border pb-4">
            <TrendingUp className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Your Toolkit
              </h2>
              <p className="text-xs text-muted-foreground">
                Quick access to your saved Stock Vision features
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/watchlist"
              className="rounded-xl border border-border bg-muted/30 p-3.5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Watchlist ({initialData.stats.watchlistCount})
            </Link>
            <Link
              href="/alerts"
              className="rounded-xl border border-border bg-muted/30 p-3.5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Alerts ({initialData.stats.activeAlerts + initialData.stats.triggeredAlerts})
            </Link>
            <Link
              href="/screener"
              className="rounded-xl border border-border bg-muted/30 p-3.5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Screener
            </Link>
            <Link
              href="/compare"
              className="rounded-xl border border-border bg-muted/30 p-3.5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Compare Stocks
            </Link>
          </div>
        </section>
      </div>

      {/* Notifications Inbox */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Notifications
              </h2>
              <p className="text-xs text-muted-foreground">
                Messages and announcements from Stock Vision
              </p>
            </div>
          </div>
          {unreadCount > 0 && (
            <span className="rounded-full bg-yellow-500/15 px-2.5 py-0.5 text-xs font-semibold text-yellow-700 dark:text-yellow-400">
              {unreadCount} new
            </span>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No notifications yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {notifications.map((n) => (
              <li
                key={n._id}
                className={`flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between ${
                  n.read ? "opacity-70" : ""
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      {n.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        n.type === "warning"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          : n.type === "alert"
                            ? "bg-red-500/15 text-red-700 dark:text-red-400"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {n.type}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  {n.createdAt && (
                    <p className="text-xs text-muted-foreground/80">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  )}
                </div>

                {!n.read && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkRead(n._id)}
                    className="shrink-0 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5 mr-1" />
                    Mark read
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Danger Zone: Soft-delete / Deactivate Account */}
      <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-base font-semibold text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Delete / Deactivate Account
            </h2>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Deactivating your account signs you out and stops all emails
              immediately. Your saved data is retained safely in our database so
              it can be recovered if needed.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeactivateOpen(true)}
            className="shrink-0 border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
          >
            Deactivate Account
          </Button>
        </div>
      </section>

      <Dialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Deactivate Your Account
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Your account will be deactivated and you will be signed out
              immediately. Your data will <strong>not</strong> be permanently
              deleted. Type <strong>DEACTIVATE</strong> below to confirm.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="confirm-deactivate">Confirmation</Label>
            <Input
              id="confirm-deactivate"
              value={deactivateConfirmText}
              onChange={(e) => setDeactivateConfirmText(e.target.value)}
              placeholder="Type DEACTIVATE"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeactivateOpen(false);
                setDeactivateConfirmText("");
              }}
              disabled={deactivating}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDeactivateAccount}
              disabled={
                deactivating ||
                deactivateConfirmText.trim().toUpperCase() !== "DEACTIVATE"
              }
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              {deactivating && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Deactivate Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default ProfileClient;
