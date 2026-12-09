"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ChevronDown } from "lucide-react";
import type { AppConfig } from "@/lib/appConfig";
import { isValidEmail, isValidPhone } from "@/lib/validation";
import { usePublicCourses } from "@/hooks/usePublicCourses";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

const QUALIFICATIONS = [
  { value: "high_school", label: "High School (10th / 12th)" },
  { value: "undergraduate", label: "Undergraduate (pursuing)" },
  { value: "graduate", label: "Graduate / Post-Graduate" },
  { value: "fresher", label: "Fresher" },
  { value: "working_professional", label: "Working Professional" },
];

// const ACADEMY_LOCATIONS = [
//   {
//     address: "Bethel House Near Naveen Vidhya Mandir School Napier Town Jabalpur.",
//     googleMapLocation: "https://maps.google.com/?q=Vipprow+Academy+Jabalpur",
//   },
// ];

function formatTime12h(timeStr: string): string {
  if (!timeStr) return "";
  const [hoursStr, minutesStr] = timeStr.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr;
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  return `${hours}:${minutes} ${ampm}`;
}

/** Demo slots every 30 minutes, 10:00 AM to 6:30 PM (the academy's daytime hours). Values stay "HH:MM". */
const TIME_SLOTS: string[] = Array.from({ length: 18 }, (_, i) => {
  const mins = 10 * 60 + i * 30;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
});

type Field = {
  name: string;
  email: string;
  phone: string;
  course: string;
  qualification: string;
  city: string;
  state: string;
  message: string;
  date: string;
  timeslot: string;
};

const INITIAL: Field = {
  name: "",
  email: "",
  phone: "",
  course: "",
  qualification: "",
  city: "",
  state: "",
  message: "",
  date: "",
  timeslot: "",
};

type DemoClassContext = {
  branchName: string;
  city: string | null;
  businessName: string | null;
  leadFound: boolean;
};

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-xl border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground",
    "outline-none transition-all duration-200",
    "focus:ring-2 focus:ring-primary/40 focus:border-primary",
    hasError
      ? "border-red-400 focus:ring-red-300/40 focus:border-red-400"
      : "border-border hover:border-primary/30",
  ].join(" ");
}

export function LeadForm({
  branchId,
  leadId,
  urlName,
  urlMobile,
  appConfig,
}: {
  branchId?: string;
  leadId?: string;
  urlName?: string;
  urlMobile?: string;
  appConfig?: AppConfig | null;
} = {}) {
  const [fields, setFields] = useState<Field>(() => ({
    ...INITIAL,
    name: urlName ?? "",
    phone: urlMobile ? urlMobile.replace(/\D/g, "") : "",
  }));
  const [errors, setErrors] = useState<Partial<Field>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [demoContext, setDemoContext] = useState<DemoClassContext | null>(null);
  const [contextLoading, setContextLoading] = useState(!!leadId);
  const [contextError, setContextError] = useState<string | null>(null);

  const {
    courses,
    loading: coursesLoading,
    fromApi: coursesFromApi,
  } = usePublicCourses(branchId);
  const [leadCourseName, setLeadCourseName] = useState("");

  // The user's pick wins; otherwise pre-select the course a known lead wanted
  const selectedCourse =
    fields.course ||
    (leadCourseName
      ? (courses.find(
          (c) => c.label.toLowerCase() === leadCourseName.toLowerCase(),
        )?.value ?? "")
      : "");

  useEffect(() => {
    if (!leadId) return;

    let cancelled = false;

    (async () => {
      try {
        const params = new URLSearchParams({ leadId });
        if (branchId) params.set("branchId", branchId);

        const res = await fetch(
          `${API_URL}/leads/demo-class/context?${params.toString()}`,
        );
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json?.success) {
          setContextError(
            json?.message ?? "We couldn't load your demo class details.",
          );
          return;
        }

        const { data } = json;
        setDemoContext({
          branchName: data.branchName,
          city: data.city ?? null,
          businessName: data.businessName ?? null,
          leadFound: !!data.lead,
        });

        if (data.lead) {
          setFields((prev) => ({
            ...prev,
            name: data.lead.name || prev.name,
            email: data.lead.email || prev.email,
            phone: data.lead.mobile || prev.phone,
          }));
          setLeadCourseName(String(data.lead.courseInterested ?? ""));
        }
      } catch {
        if (!cancelled) {
          setContextError("We couldn't load your demo class details.");
        }
      } finally {
        if (!cancelled) setContextLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [leadId, branchId]);

  function set(key: keyof Field, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    if (apiError) setApiError(null);
  }

  function validate(): boolean {
    const next: Partial<Field> = {};
    if (!fields.name.trim()) next.name = "Full name is required.";
    if (!fields.email.trim()) {
      next.email = "Email address is required.";
    } else if (!isValidEmail(fields.email)) {
      next.email = "Please enter a valid email address (e.g. name@example.com).";
    }
    if (!fields.phone.trim()) {
      next.phone = "Phone number is required.";
    } else if (!isValidPhone(fields.phone)) {
      next.phone = "Phone number must be a valid 10-digit mobile number.";
    }
    if (!selectedCourse) next.course = "Please select a course.";
    if (!fields.qualification)
      next.qualification = "Please select your qualification.";
    if (!fields.city.trim()) next.city = "City is required.";
    if (!fields.state.trim()) next.state = "State is required.";
    if (!fields.date) next.date = "Preferred demo date is required.";
    if (!fields.timeslot) next.timeslot = "Preferred timeslot is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch(`${API_URL}/leads/demo-class`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name.trim(),
          mobile: fields.phone.trim(),
          email: fields.email.trim() || undefined,
          city: fields.city.trim() || undefined,
          state: fields.state.trim() || undefined,
          ...(coursesFromApi
            ? { courseId: selectedCourse }
            : {
                courseInterested:
                  courses.find((c) => c.value === selectedCourse)?.label ??
                  selectedCourse,
              }),
          respondentType: fields.qualification || undefined,
          source: "demo_class",
          remarks: fields.message.trim() || undefined,
          branchId: branchId || undefined,
          leadId: leadId || undefined,
          date: fields.date || undefined,
          timeslot: formatTime12h(fields.timeslot) || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setApiError(data?.message ?? "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setApiError(
        "Unable to reach the server. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <section className="pb-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl mx-auto text-center bg-card border border-border rounded-2xl p-12 shadow-sm"
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mb-3">
            Demo Class Requested!
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Thank you,{" "}
            <span className="text-foreground font-medium">
              {fields.name.split(" ")[0]}
            </span>
            . Our team will reach out to you at{" "}
            <span className="text-primary">{fields.email}</span>{" "}
            shortly to confirm your free demo class slot for{" "}
            <span className="text-foreground font-medium">{fields.date}</span> at{" "}
            <span className="text-foreground font-medium">{formatTime12h(fields.timeslot)}</span>.
          </p>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="pb-24 px-3 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className="max-w-2xl mx-auto bg-card border border-border rounded-2xl px-4 py-6 sm:p-8 md:p-12 shadow-sm"
      >
        {leadId && contextLoading && (
          <div className="mb-6 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Loading your demo class details…
          </div>
        )}

        {contextError && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {contextError}
          </div>
        )}

        {demoContext && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/8 px-4 py-3 text-sm text-foreground">
            You&apos;re booking a free demo class with{" "}
            <span className="font-medium">
              {demoContext.businessName ?? demoContext.branchName}
            </span>{" "}
            — {demoContext.branchName}
            {demoContext.city ? `, ${demoContext.city}` : ""}.
            {demoContext.leadFound && (
              <span> We&apos;ve pre-filled your details below.</span>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Full Name <span className="text-primary">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Arjun Sharma"
              value={fields.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputClass(!!errors.name)}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Email + Phone row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Email Address <span className="text-primary">*</span>
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={fields.email}
                onChange={(e) => set("email", e.target.value)}
                className={inputClass(!!errors.email)}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Phone Number <span className="text-primary">*</span>
              </label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                maxLength={10}
                value={fields.phone}
                onChange={(e) =>
                  set("phone", e.target.value.replace(/\D/g, ""))
                }
                className={inputClass(!!errors.phone)}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
              )}
            </div>
          </div>

          {/* Course Interest */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Course Interest <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <select
                value={selectedCourse}
                onChange={(e) => set("course", e.target.value)}
                disabled={coursesLoading}
                className={[
                  inputClass(!!errors.course),
                  "appearance-none cursor-pointer pr-10",
                ].join(" ")}
              >
                <option value="" disabled>
                  {coursesLoading ? "Loading courses…" : "Select a course"}
                </option>
                {courses.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.duration ? `${c.label} (${c.duration})` : c.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
            {errors.course && (
              <p className="mt-1.5 text-xs text-red-500">{errors.course}</p>
            )}
          </div>

          {/* Qualification */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Current Qualification <span className="text-primary">*</span>
            </label>
            <div className="relative">
            <select
              value={fields.qualification}
              onChange={(e) => set("qualification", e.target.value)}
              className={[
                inputClass(!!errors.qualification),
                "appearance-none cursor-pointer pr-10",
              ].join(" ")}
            >
              <option value="" disabled>
                Select your qualification
              </option>
              {QUALIFICATIONS.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            </div>
            {errors.qualification && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.qualification}
              </p>
            )}
          </div>

          {/* Preferred Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Preferred Demo Date <span className="text-primary">*</span>
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={fields.date || ""}
                onChange={(e) => set("date", e.target.value)}
                className={[
                  inputClass(!!errors.date),
                  "cursor-pointer",
                ].join(" ")}
              />
              {errors.date && (
                <p className="mt-1.5 text-xs text-red-500">{errors.date}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Preferred Demo Time <span className="text-primary">*</span>
              </label>
              <div className="relative">
                <select
                  value={fields.timeslot || ""}
                  onChange={(e) => set("timeslot", e.target.value)}
                  className={[
                    inputClass(!!errors.timeslot),
                    "appearance-none cursor-pointer pr-10",
                  ].join(" ")}
                >
                  <option value="" disabled>
                    Select a time
                  </option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {formatTime12h(t)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
              {errors.timeslot && (
                <p className="mt-1.5 text-xs text-red-500">{errors.timeslot}</p>
              )}
            </div>
          </div>

          {/* City + State row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                City <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Jabalpur"
                value={fields.city}
                onChange={(e) => set("city", e.target.value)}
                className={inputClass(!!errors.city)}
              />
              {errors.city && (
                <p className="mt-1.5 text-xs text-red-500">{errors.city}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                State <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Madhya Pradesh"
                value={fields.state}
                onChange={(e) => set("state", e.target.value)}
                className={inputClass(!!errors.state)}
              />
              {errors.state && (
                <p className="mt-1.5 text-xs text-red-500">{errors.state}</p>
              )}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Tell us about yourself{" "}
              <span className="text-muted-foreground font-normal">
                *
              </span>
            </label>
            <textarea
              rows={4}
              placeholder="Your goals, background, or anything you'd like us to know..."
              value={fields.message}
              onChange={(e) => set("message", e.target.value)}
              className={[inputClass(false), "resize-none"].join(" ")}
            />
          </div>

          {/* API-level error */}
          {apiError && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600">
              {apiError}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                Booking…
              </span>
            ) : (
              "Book My Demo Class →"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            By submitting, you agree to be contacted by the Vipprow Academy
            team to schedule your demo class.
          </p>
        </form>
      </motion.div>

    </section>
  );
}
