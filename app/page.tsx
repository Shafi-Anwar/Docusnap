"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();

      if (data.user) {
        router.push("/dashboard");
      }
    };

    checkUser();
  }, [router]);

  return (
    <main className="min-h-screen bg-background text-foreground">
        <header className="border-b">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="font-semibold text-lg">DocuSnap</h1>

          <div className="flex gap-3 items-center">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-black">
              Features
            </Link>

            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <h2 className="text-5xl font-bold tracking-tight">
          Turn messy text into structured content
        </h2>

        <p className="mt-5 text-muted-foreground max-w-2xl mx-auto">
          DocuSnap helps you convert raw ideas into emails, blogs, LinkedIn posts,
          and resume bullets instantly.
        </p>

        <div className="mt-10">
          <Link href="/login">
            <Button size="lg">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-muted/40 py-20">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-6">

          <Card className="p-6">
            <h3 className="font-medium">Fast Formatting</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Convert raw text into structured outputs instantly.
            </p>
          </Card>

          <Card className="p-6">
            <h3 className="font-medium">Multiple Formats</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Email, blog, LinkedIn, resume support in one tool.
            </p>
          </Card>

          <Card className="p-6">
            <h3 className="font-medium">AI Powered</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Smart AI formatting using advanced models.
            </p>
          </Card>

        </div>
      </section>
      {/* PRICING */}
<section className="max-w-5xl mx-auto px-6 py-20 text-center">
  <h2 className="text-3xl font-bold mb-4">Simple Pricing</h2>
  <p className="text-muted-foreground mb-10">One time payment. Lifetime access.</p>

  <Card className="max-w-sm mx-auto p-8">
    <h3 className="text-2xl font-bold">$9</h3>
    <p className="text-sm text-muted-foreground mt-1">Lifetime Access</p>
    <ul className="text-sm text-left mt-6 space-y-2">
      <li>✅ Email generation</li>
      <li>✅ Blog writing</li>
      <li>✅ LinkedIn posts</li>
      <li>✅ Resume bullets</li>
      <li>✅ History saved</li>
    </ul>
    <a href="YOUR_GUMROAD_LINK" target="_blank">
      <Button className="w-full mt-6">Buy Now — $9</Button>
    </a>
  </Card>
</section>
      {/* FOOTER */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Built with Next.js + Supabase + AI
      </footer>

    </main>
  );
}