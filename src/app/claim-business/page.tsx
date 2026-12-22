"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Metadata } from "next";
import { ArrowRight, Building2, ClipboardList, Gift, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const benefits = [
  {
    icon: PencilLine,
    title: "Correct Your Listing",
    description: "Tell us if your phone number, hours, website or address is wrong or missing.",
  },
  {
    icon: Gift,
    title: "Free",
    description: "Claiming a listing costs nothing.",
  },
  {
    icon: ClipboardList,
    title: "No Account Needed",
    description: "Pick your listing and fill in one short form.",
  },
];

const steps = [
  {
    number: 1,
    title: "Find Your Listing",
    description: "Search for your business by name, or press \"Claim this listing\" on its page.",
  },
  {
    number: 2,
    title: "Tell Us Who You Are",
    description: "Give us your name, your role, a phone number and an email address.",
  },
  {
    number: 3,
    title: "We Check Your Claim",
    description: "We may call or email you with a question.",
  },
];

const faqs = [
  {
    question: "How long does it take?",
    answer: "We check every claim by hand, so there is no fixed time.",
  },
  {
    question: "Is there a cost to claim my business?",
    answer: "No, claiming your business is free.",
  },
  {
    question: "What information do I need to provide?",
    answer: "Your name, your role in the business, a phone number and an email address. We may call to verify your claim.",
  },
  {
    question: "Can I change the address, phone number or hours myself?",
    answer: "Not on the site. Write the right details in the notes of your claim and we can correct them.",
  },
  {
    question: "Can I claim multiple businesses?",
    answer: "Yes. If you own or manage more than one, send one claim for each listing.",
  },
  {
    question: "What if my business is not listed?",
    answer: "Send us its name and address through the contact page.",
  },
];

export default function ClaimBusinessPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary/10 blur-3xl rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/5 blur-3xl rounded-full" />

        <section className="container mx-auto px-4 py-16 lg:py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto space-y-6"
          >
            <Badge variant="secondary" className="text-sm">
              Claim Your Business
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-foreground">
              Claim Your Business Listing
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Do you own or manage a water damage restoration company? Tell us which listing is yours
              and what we should correct.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Button asChild size="lg" className="btn-primary">
                <Link href="/dashboard/claim">
                  Claim Your Business
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/search">Search for Your Business</Link>
              </Button>
            </div>
          </motion.div>
        </section>
      </div>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 pb-12 lg:pb-16">
        <Card className="border-border/60 bg-card/80 backdrop-blur">
          <CardContent className="p-8 lg:p-10 space-y-8">
            <h2 className="text-center text-2xl md:text-3xl font-semibold text-foreground">
              Why Claim Your Business?
            </h2>

            <div className="grid gap-6 md:grid-cols-3">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex flex-col gap-3 p-6 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg text-foreground">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Process Steps */}
      <section className="container mx-auto px-4 pb-12 lg:pb-16">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            All you need is one short form.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                  {step.number}
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-full w-full">
                  <div className="h-0.5 bg-border relative">
                    <ArrowRight className="w-5 h-5 text-muted-foreground absolute right-0 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="container mx-auto px-4 pb-12 lg:pb-16">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about claiming your business.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-border/60 bg-card/80 backdrop-blur">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 pb-16 lg:pb-24">
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-8 lg:p-12 text-center space-y-6">
            <Building2 className="w-16 h-16 mx-auto text-primary" />
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
              Ready to Claim Your Business?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              It is free, and the form takes a few minutes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="btn-primary">
                <Link href="/dashboard/claim">
                  Claim Your Business Now
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">Contact Support</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
