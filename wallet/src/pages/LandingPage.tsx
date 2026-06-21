import { useConvexAuth } from "convex/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function LandingPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[oklch(0.06_0.005_260)]">
      {/* Ambient glow */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />

      <section className="relative flex-1 flex flex-col items-center justify-center px-4 py-16 md:py-24">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          {/* OrbiSphere logo */}
          <div className="w-20 h-20 mx-auto rounded-full border border-red-500/20 flex items-center justify-center pulse-glow">
            <div className="w-12 h-12 rounded-full border border-red-500/30 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-red-500" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-red-50 leading-[1.1]">
              OrbiSphere
            </h1>
            <p className="text-lg text-red-300/40 font-light max-w-md mx-auto">
              Where every wallet is a node. Where every node is the network.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin mx-auto" />
            ) : isAuthenticated ? (
              <Button
                asChild
                className="bg-red-600 hover:bg-red-500 text-white px-8 py-5"
              >
                <Link to="/dashboard">
                  Enter Wallet
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  asChild
                  className="bg-red-600 hover:bg-red-500 text-white px-8 py-5"
                >
                  <Link to="/signup">
                    Create Wallet
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-red-500/20 text-red-200 hover:bg-red-500/10 px-8 py-5"
                >
                  <Link to="/login">Sign In</Link>
                </Button>
              </>
            )}
          </div>

          <p className="text-xs font-mono text-red-500/20 pt-8">
            Powered by SphereChain • LinkUSD Native Currency
          </p>
        </div>
      </section>
    </div>
  );
}
