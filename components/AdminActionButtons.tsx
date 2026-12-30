"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Ban,
  Bell,
  CheckCircle2,
  Loader2,
  Mail,
  Play,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  forceRunPriceAlerts,
  resendEmail,
  sendCustomEmail,
  sendUserNotification,
  toggleBlockUser,
  triggerSentiment,
} from "@/lib/actions/admin.actions";

export function ForceRunAlertsButton() {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      const res = await forceRunPriceAlerts();
      if (res.success) toast.success(res.message);
      else toast.error(res.error);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <Play className="h-4 w-4 mr-2" />
      )}
      Force Run Alerts
    </Button>
  );
}

export function TriggerSentimentForm() {
  const [symbol, setSymbol] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim()) return;
    setPending(true);
    try {
      const res = await triggerSentiment(symbol);
      if (res.success) {
        toast.success(res.message);
        setSymbol("");
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        value={symbol}
        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
        placeholder="e.g. AAPL"
        className="w-36"
      />
      <Button
        type="submit"
        disabled={pending || !symbol.trim()}
        className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4 mr-2" />
        )}
        Analyze
      </Button>
    </form>
  );
}

export function ReanalyzeSentimentButton({ symbol }: { symbol: string }) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      const res = await triggerSentiment(symbol);
      if (res.success) toast.success(res.message);
      else toast.error(res.error);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={pending}
      className="cursor-pointer"
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
      )}
      {pending ? "" : "Re-run"}
    </Button>
  );
}

export function ResendEmailButton({
  userId,
  type,
}: {
  userId: string;
  type: "welcome" | "news";
}) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      const res = await resendEmail(userId, type);
      if (res.success) toast.success(res.message);
      else toast.error(res.error);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={pending}
      className="cursor-pointer"
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Mail className="h-3.5 w-3.5 mr-1.5" />
      )}
      {pending ? "" : type === "welcome" ? "Welcome" : "News"}
    </Button>
  );
}

export function BlockUserButton({
  userId,
  email,
  blocked,
}: {
  userId: string;
  email: string;
  blocked: boolean;
}) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      const res = await toggleBlockUser(
        userId,
        !blocked,
        !blocked ? `Restricted by admin for ${email}` : undefined,
      );
      if (res.success) toast.success(res.message);
      else toast.error(res.error);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={pending}
      className={
        blocked
          ? "text-green-600 dark:text-green-400 border-green-500/30 hover:bg-green-500/10 cursor-pointer"
          : "text-red-600 dark:text-red-400 border-red-500/30 hover:bg-red-500/10 cursor-pointer"
      }
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : blocked ? (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
          Unblock
        </>
      ) : (
        <>
          <Ban className="h-3.5 w-3.5 mr-1" />
          Block
        </>
      )}
    </Button>
  );
}

export function SendNotificationDialog({
  targetUserId,
  targetLabel,
  triggerLabel = "Notify",
  isBroadcast = false,
}: {
  targetUserId: string;
  targetLabel: string;
  triggerLabel?: string;
  isBroadcast?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"info" | "warning" | "alert" | "announcement">("info");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    try {
      const res = await sendUserNotification(targetUserId, title, message, type);
      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        setTitle("");
        setMessage("");
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={isBroadcast ? "default" : "outline"}
          size="sm"
          className={
            isBroadcast
              ? "bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
              : "cursor-pointer"
          }
        >
          <Bell className="h-3.5 w-3.5 mr-1" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle>Send Notification to {targetLabel}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`notif-type-${targetUserId}`}>Type</Label>
            <Select
              value={type}
              onValueChange={(v) =>
                setType(v as "info" | "warning" | "alert" | "announcement")
              }
            >
              <SelectTrigger id={`notif-type-${targetUserId}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="announcement">Announcement</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="alert">Alert</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`notif-title-${targetUserId}`}>Title</Label>
            <Input
              id={`notif-title-${targetUserId}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Important update"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`notif-msg-${targetUserId}`}>Message</Label>
            <Textarea
              id={`notif-msg-${targetUserId}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your notification message..."
              rows={4}
              required
            />
          </div>
          <Button
            type="submit"
            disabled={pending}
            className="yellow-btn w-full"
          >
            {pending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send Notification
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SendEmailDialog({
  recipientEmail,
  triggerLabel = "Email",
}: {
  recipientEmail: string;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    try {
      const res = await sendCustomEmail(recipientEmail, subject, bodyText);
      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        setSubject("");
        setBodyText("");
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="cursor-pointer">
          <Mail className="h-3.5 w-3.5 mr-1" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle>Send Email to {recipientEmail}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`email-subject-${recipientEmail}`}>Subject</Label>
            <Input
              id={`email-subject-${recipientEmail}`}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Message from Stock Vision"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`email-body-${recipientEmail}`}>Message</Label>
            <Textarea
              id={`email-body-${recipientEmail}`}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Write your email..."
              rows={5}
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="yellow-btn w-full">
            {pending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send Email
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
