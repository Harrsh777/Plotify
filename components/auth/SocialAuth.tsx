"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Button } from "../ui/button";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useToast } from "@/components/ui/use-toast";

type Provider = "google" | "github";

const PROVIDERS: { id: Provider; label: string; icon: string; className: string }[] = [
  { id: "google", label: "Continue with Google", icon: "/images/google.png", className: "w-full mb-3" },
  { id: "github", label: "Continue with Github", icon: "/images/github.png", className: "w-full mb-2" },
];

export default function SocialAuth() {
  const supabase = createClientComponentClient();
  const { toast } = useToast();
  // Tracks which provider is mid-redirect so the buttons can't be clicked twice
  const [pendingProvider, setPendingProvider] = useState<Provider | null>(null);

  // One shared handler instead of a copy per provider
  const signInWith = async (provider: Provider) => {
    setPendingProvider(provider);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (error) {
      setPendingProvider(null);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      {PROVIDERS.map((provider) => (
        <Button
          key={provider.id}
          variant="outline"
          className={provider.className}
          onClick={() => signInWith(provider.id)}
          disabled={pendingProvider !== null}
          aria-busy={pendingProvider === provider.id}
        >
          <Image
            src={provider.icon}
            width={25}
            height={25}
            alt=""
            aria-hidden="true"
            className="mr-5"
          />
          {pendingProvider === provider.id ? "Redirecting..." : provider.label}
        </Button>
      ))}
    </div>
  );
}
