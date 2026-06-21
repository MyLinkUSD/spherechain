import { useQuery } from "convex/react";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

export function ReceivePage() {
  const wallet = useQuery(api.wallet.getWallet);
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (wallet) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!wallet) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/dashboard")}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-light tracking-tight">Receive LinkUSD</h1>
      </div>

      <Card className="bg-card/50 border-red-500/8">
        <CardContent className="pt-6 space-y-6">
          <div className="text-center">
            {/* Visual QR-like sphere grid */}
            <div className="w-48 h-48 mx-auto mb-6 rounded-2xl bg-white/[0.03] border border-red-500/15 p-4 flex items-center justify-center">
              <div className="grid grid-cols-8 gap-1">
                {Array.from({ length: 64 }).map((_, i) => {
                  const hash = wallet.address.charCodeAt(i % wallet.address.length);
                  const isActive = hash % 3 !== 0;
                  return (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded-sm ${
                        isActive ? "bg-red-500" : "bg-red-500/10"
                      }`}
                      style={{ opacity: isActive ? 0.3 + (hash % 7) * 0.1 : 0.1 }}
                    />
                  );
                })}
              </div>
            </div>

            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
              Your Wallet Address
            </p>
            <div className="bg-white/[0.03] border border-red-500/15 rounded-lg p-4 mb-4">
              <p className="font-mono text-sm text-red-200 break-all leading-relaxed">
                {wallet.address}
              </p>
            </div>

            <Button
              onClick={handleCopy}
              variant="outline"
              className="border-red-500/20 text-red-200 hover:bg-red-500/10"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-1.5 text-green-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1.5" />
                  Copy Address
                </>
              )}
            </Button>
          </div>

          <div className="border-t border-border/30 pt-4">
            <p className="text-xs text-muted-foreground text-center">
              Share this address to receive LinkUSD. Only send LinkUSD to this
              address on the OrbiSphere network.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
