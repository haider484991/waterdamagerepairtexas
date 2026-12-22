"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Building2,
  Search,
  CheckCircle2,
  Phone,
  Mail,
  ArrowRight,
  Loader2,
  MapPin,
  Star,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Listing {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  ratingAvg: string | null;
  reviewCount: number | null;
}

const steps = [1, 2, 3];

const SEND_ERROR = "We could not send your claim. Please try again in a few minutes.";

export function ClaimForm({ preselected }: { preselected: Listing | null }) {
  const [currentStep, setCurrentStep] = useState(preselected ? 2 : 1);
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<{ listings: Listing[]; total: number } | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState(preselected);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    phone: "",
    email: "",
    notes: "",
  });

  // Scroll up to each new step. Otherwise a phone stays at the button just pressed, far below "Claim Sent".
  const stepsRef = useRef<HTMLDivElement>(null);
  const goToStep = (step: number) => {
    setCurrentStep(step);
    stepsRef.current?.scrollIntoView();
  };

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setIsSearching(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=10`);
      if (!response.ok) throw new Error(`Search answered ${response.status}`);
      const data = await response.json();

      setResults({ listings: data.data, total: data.pagination.total });
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to search businesses");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectBusiness = (business: Listing) => {
    setSelectedBusiness(business);
    goToStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedBusiness || !formData.role) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId: selectedBusiness.id, ...formData }),
      });

      const data = await response.json();

      if (response.ok) {
        goToStep(3);
      } else {
        toast.error(data.error || SEND_ERROR);
      }
    } catch {
      toast.error(SEND_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-accent flex items-center justify-center">
            <Building2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Claim Your Business</h1>
          <p className="text-muted-foreground">
            Tell us which listing is yours. It is free, and you do not need an account.
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div ref={stepsRef} className="flex items-center justify-center mb-8 scroll-mt-24">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step
                    ? "bg-primary border-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {currentStep > step ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <span className="text-sm font-medium">{step}</span>
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 sm:w-24 h-0.5 mx-2 ${
                    currentStep > step ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card rounded-xl p-6"
        >
          {/* Step 1: Search for Business */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Find Your Business</h2>
                <p className="text-sm text-muted-foreground">
                  Search by business name, street address or city
                </p>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    aria-label="Business name, street address or city"
                    placeholder="Business name, address or city"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="pl-10"
                  />
                </div>
                <Button onClick={handleSearch} disabled={isSearching}>
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Search"
                  )}
                </Button>
              </div>

              {results && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground" role="status">
                    {results.total === 0
                      ? "No listing found. Try a shorter name or the street address."
                      : results.total > results.listings.length
                        ? `Showing ${results.listings.length} of ${results.total} results. Is yours missing? Search for its street address.`
                        : `${results.total} ${results.total === 1 ? "result" : "results"} found`}
                  </p>
                  {results.listings.map((business) => (
                    <button
                      key={business.id}
                      onClick={() => handleSelectBusiness(business)}
                      className="w-full p-4 rounded-lg border text-left transition-colors border-border hover:border-primary/50 hover:bg-secondary/50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium">{business.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>
                              {business.address}
                              <br />
                              {business.city}, {business.state}
                            </span>
                          </div>
                          {business.reviewCount ? (
                            <div className="flex items-center gap-1 text-sm mt-1">
                              <Star className="w-3 h-3 fill-blue-500 text-blue-500" />
                              <span>{business.ratingAvg}</span>
                              <span className="text-muted-foreground">
                                ({business.reviewCount} {business.reviewCount === 1 ? "review" : "reviews"})
                              </span>
                            </div>
                          ) : null}
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">
                  Can&apos;t find your business? Send us its name and address through the contact page.
                </p>
                <Button variant="outline" asChild>
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Who is asking */}
          {currentStep === 2 && selectedBusiness && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Tell Us Who You Are</h2>
                <div className="p-3 rounded-lg bg-secondary/50 mt-2">
                  <p className="font-medium">{selectedBusiness.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBusiness.address}
                    <br />
                    {selectedBusiness.city}, {selectedBusiness.state}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      maxLength={200}
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Your Role *</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) =>
                      setFormData({ ...formData, role: value })
                    }
                  >
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="employee">Authorized Employee</SelectItem>
                      <SelectItem value="marketing">Marketing Representative</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Business Phone *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      maxLength={50}
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    We may call this number to verify your claim
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Is something on the listing wrong or missing? How can we check that the business is yours?"
                    maxLength={5000}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    goToStep(1);
                    setSelectedBusiness(null);
                  }}
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Claim"
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Step 3: Success */}
          {currentStep === 3 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Claim Sent</h2>
              <p className="text-muted-foreground mb-6">
                Thank you. We check every claim and may call or email you with a question.
              </p>
              <Button asChild>
                <Link href="/">Browse Directory</Link>
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
