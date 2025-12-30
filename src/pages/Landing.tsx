import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Activity, TrendingUp, Target, Mic } from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "Record Your Voice",
    description: "Simple 30-second recordings analyzed in real-time using advanced audio processing.",
  },
  {
    icon: Activity,
    title: "Get Your Score",
    description: "Receive a comprehensive Voice Score based on pitch, resonance, stability, and presence.",
  },
  {
    icon: Target,
    title: "Personalized Training",
    description: "Get daily exercises tailored to your weak areas for maximum improvement.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description: "Watch your voice transform over time with detailed progress tracking.",
  },
];

export default function Landing() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />

        <div className="container relative mx-auto px-4 py-24 md:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-2 text-sm">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Voice training for the modern man</span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Train your voice.
              <br />
              <span className="text-gradient">Measure your progress.</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
              Analyze your vocal characteristics, get a personalized Voice Score, and follow 
              daily training routines designed to develop a more powerful, commanding voice.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="text-base px-8 h-12 glow-primary" asChild>
                <Link to="/onboarding">
                  Analyze My Voice
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="text-base px-8 h-12" asChild>
                <Link to="/login">I already have an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border bg-card/30">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              How VoiceMax works
            </h2>
            <p className="mt-4 text-muted-foreground">
              A simple four-step process to develop your best voice.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group relative rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:bg-card/80"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div className="absolute top-6 right-6 text-4xl font-display font-bold text-muted/20">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Ready to unlock your voice?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Join thousands of men who are developing more powerful, confident voices.
            </p>
            <Button size="lg" className="mt-8 text-base px-8 h-12 glow-primary" asChild>
              <Link to="/onboarding">
                Start Free Analysis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <span className="font-display font-bold">VoiceMax</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} VoiceMax. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
