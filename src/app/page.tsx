"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  ClipboardCheck,
  Camera,
  Download,
  Cloud,
  BarChart3,
  Lock,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";

const features = [
  {
    icon: ClipboardCheck,
    title: "Digital Report Builder",
    desc: "Create structured inspection reports with cover page, issues list, and checklists — no paper required.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Camera,
    title: "Photo Documentation",
    desc: "Upload photos, annotate with freehand drawing, add captions. Up to 4 photos per page, unlimited pages.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Download,
    title: "Instant PDF Export",
    desc: "Professional A4 PDF generated in seconds, exactly as it looks on screen. No watermarks.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Cloud,
    title: "Cloud Save & Sync",
    desc: "Every report saved securely to your account. Access from any device. Never lose your work.",
    color: "bg-sky-50 text-sky-600",
  },
  {
    icon: BarChart3,
    title: "Power BI Dashboard",
    desc: "Connect Power BI directly to your data. Charts for issues by category, compliance rates, inspector activity.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Lock,
    title: "Fully Private",
    desc: "Your reports are visible only to you. Row-level security enforced at the database level.",
    color: "bg-rose-50 text-rose-600",
  },
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes — create your account, start building reports, and download PDFs at no cost.",
  },
  {
    q: "How does it connect to Power BI?",
    a: "Your data lives in a PostgreSQL database. Power BI Desktop connects directly via a read-only role. Full instructions in the docs.",
  },
  {
    q: "Can multiple inspectors use the same account?",
    a: "Currently each user has their own account. Team / agency plans are coming soon.",
  },
  {
    q: "What happens to photos?",
    a: "Photos are compressed client-side and stored securely in cloud storage. Only you can access them.",
  },
  {
    q: "Can I use it offline?",
    a: "The PDF export and report building work in the browser, but saving to the cloud requires an internet connection.",
  },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left font-semibold text-gray-900 text-sm hover:bg-gray-50 transition-colors"
      >
        {q}
        <span className={`ml-4 shrink-0 transition-transform duration-200 ${open ? "rotate-45" : ""}`}>
          <X size={16} className={open ? "text-gray-400" : "hidden"} />
          {!open && <span className="text-gray-400 text-lg leading-none">+</span>}
        </span>
      </button>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="px-6 pb-4 text-sm text-gray-500"
        >
          {a}
        </motion.div>
      )}
    </div>
  );
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-16 gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-xs">IH</span>
            </div>
            <span className="font-bold text-gray-900">InspectHub</span>
          </div>
          <div className="flex-1" />
          {/* Desktop links */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
            >
              Start free
            </Link>
          </div>
          {/* Mobile hamburger */}
          <button
            className="sm:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMobileNavOpen((v) => !v)}
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {/* Mobile menu */}
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="sm:hidden bg-white border-b border-gray-200 px-4 pb-4 flex flex-col gap-2"
          >
            <Link
              href="/login"
              onClick={() => setMobileNavOpen(false)}
              className="block px-4 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileNavOpen(false)}
              className="block px-4 py-3 rounded-xl text-sm font-semibold text-center bg-emerald-600 text-white"
            >
              Start free
            </Link>
          </motion.div>
        )}
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 border border-emerald-200"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Built for inspection professionals
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-bold text-gray-900 leading-tight mb-6"
        >
          Professional inspection{" "}
          <span className="text-emerald-600 relative">
            reports in minutes
            <svg
              className="absolute -bottom-1 left-0 w-full"
              viewBox="0 0 300 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 5.5C50 2 150 2 299 5.5"
                stroke="#6ee7b7"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-gray-500 max-w-2xl mx-auto mb-10"
        >
          Replace paper forms with a digital report builder. Add photos, annotate
          findings, export a polished PDF — and connect everything to Power BI.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Link
            href="/signup"
            className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-base transition-colors shadow-md hover:shadow-lg"
          >
            Create free account
          </Link>
          <Link
            href="/login"
            className="px-8 py-3.5 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-xl text-base border border-gray-200 transition-colors"
          >
            Sign in →
          </Link>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-5 text-xs text-gray-400"
        >
          Free · No credit card · Works in browser
        </motion.p>
      </section>

      {/* Stats strip */}
      <section className="bg-gradient-to-br from-emerald-600 to-emerald-700 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-white"
          >
            {[
              ["2–3 hrs", "saved per inspection"],
              ["Zero paper", "professional PDFs instantly"],
              ["Live analytics", "via Power BI dashboard"],
            ].map(([stat, label]) => (
              <motion.div key={stat} variants={fadeUp}>
                <p className="text-3xl font-bold mb-1">{stat}</p>
                <p className="text-emerald-100 text-sm">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Problem */}
      <section className="bg-gray-50 border-y border-gray-100 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-2xl font-bold text-gray-900 mb-3"
          >
            Still using paper inspection forms?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-gray-500 max-w-lg mx-auto"
          >
            Paper reports get lost, take hours to write, and are impossible to
            analyse. There&apos;s a better way.
          </motion.p>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-12"
        >
          Everything you need
        </motion.h2>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="border border-gray-200 rounded-2xl p-6 bg-white hover:shadow-md transition-shadow cursor-default"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}
                >
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Pricing */}
      <section className="bg-gray-50 border-y border-gray-100 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2"
          >
            Simple pricing
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-gray-500 mb-12"
          >
            Start free. No limits on reports.
          </motion.p>
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="grid sm:grid-cols-3 gap-5"
          >
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                features: [
                  "Unlimited reports",
                  "PDF & JSON export",
                  "Photo upload",
                  "Cloud save",
                  "Power BI connection",
                ],
                cta: "Get started",
                href: "/signup",
                highlight: false,
              },
              {
                name: "Professional",
                price: "$12",
                period: "/month",
                features: [
                  "Everything in Free",
                  "Custom branding / logo",
                  "Priority support",
                  "Early access features",
                ],
                cta: "Coming soon",
                href: "/signup",
                highlight: true,
              },
              {
                name: "Agency",
                price: "$49",
                period: "/month",
                features: [
                  "Up to 10 team members",
                  "Admin panel",
                  "Department management",
                  "CSV/Excel export",
                ],
                cta: "Coming soon",
                href: "/signup",
                highlight: false,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.98 }}
                className={`rounded-2xl p-6 border-2 text-left ${
                  plan.highlight
                    ? "bg-gray-900 border-gray-900 text-white"
                    : "bg-white border-gray-200"
                }`}
              >
                {plan.highlight && (
                  <div className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
                    Most Popular
                  </div>
                )}
                <p
                  className={`text-xs font-bold uppercase tracking-wider mb-3 ${
                    plan.highlight ? "text-emerald-400" : "text-gray-400"
                  }`}
                >
                  {plan.name}
                </p>
                <p className="text-3xl font-bold mb-1">
                  {plan.price}
                  <span className="text-sm font-normal ml-1 text-gray-400">
                    {plan.period}
                  </span>
                </p>
                <ul className="mt-4 space-y-2.5 text-sm mb-6">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className={`flex items-center gap-2 ${
                        plan.highlight ? "text-gray-300" : "text-gray-600"
                      }`}
                    >
                      <CheckCircle2
                        size={14}
                        className="text-emerald-500 shrink-0"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition-colors ${
                    plan.highlight
                      ? "bg-emerald-500 hover:bg-emerald-400 text-white"
                      : "bg-gray-900 hover:bg-gray-800 text-white"
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="text-2xl font-bold text-gray-900 text-center mb-10"
        >
          Frequently asked questions
        </motion.h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <FaqItem key={faq.q} q={faq.q} a={faq.a} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 py-20 text-center">
        <div className="max-w-xl mx-auto px-4">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-3xl font-bold text-white mb-3"
          >
            Ready to go digital?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-gray-400 mb-8"
          >
            Create your free account and build your first report in under 5 minutes.
          </motion.p>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <Link
              href="/signup"
              className="inline-block px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-colors shadow-lg hover:shadow-emerald-500/25 text-lg"
            >
              Start for free
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded bg-emerald-600 flex items-center justify-center">
            <span className="text-white font-bold" style={{ fontSize: "8px" }}>
              IH
            </span>
          </div>
          <span className="font-semibold text-gray-500">InspectHub</span>
        </div>
        <p>© 2026 InspectHub · Built for inspection professionals</p>
        <p className="mt-1">
          <a
            href="mailto:support@inspecthub.app"
            className="hover:text-gray-600 transition-colors"
          >
            support@inspecthub.app
          </a>
        </p>
      </footer>
    </div>
  );
}
