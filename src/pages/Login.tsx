import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";

export default function Login() {
  return (
    <Layout hideHeader>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <span className="font-display text-2xl font-bold">VoiceMax</span>
            </Link>
            <h1 className="font-display text-2xl font-bold">Welcome back</h1>
            <p className="mt-2 text-muted-foreground">
              Sign in to continue your voice training
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                />
              </div>
              <Button className="w-full glow-primary" type="button" asChild>
                <Link to="/dashboard">Sign in</Link>
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Don't have an account? </span>
              <Link to="/onboarding" className="text-primary hover:underline">
                Get started
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Auth0 integration will be configured separately.
            <br />
            This is a demo login screen.
          </p>
        </div>
      </div>
    </Layout>
  );
}
