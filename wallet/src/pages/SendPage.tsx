import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "../../convex/_generated/api";

export function SendPage() {
  const wallet = useQuery(api.wallet.getWallet);
  const contacts = useQuery(api.wallet.getContacts);
  const sendLinkUSD = useMutation(api.wallet.sendLinkUSD);
  const navigate = useNavigate();

  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSend = useCallback(async () => {
    setError("");
    const numAmount = parseFloat(amount);
    if (!toAddress.trim()) {
      setError("Enter a wallet address");
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Enter a valid amount");
      return;
    }
    if (wallet && numAmount > wallet.balance) {
      setError("Insufficient balance");
      return;
    }

    setSending(true);
    try {
      const res = await sendLinkUSD({
        toAddress: toAddress.trim(),
        amount: numAmount,
        description: description.trim() || undefined,
      });
      if (res.success) {
        setSuccess(true);
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        setError(res.error || "Transaction failed");
      }
    } catch {
      setError("Transaction failed. Try again.");
    }
    setSending(false);
  }, [toAddress, amount, description, wallet, sendLinkUSD, navigate]);

  if (success) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center animate-in fade-in zoom-in duration-300">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
            <Check className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-xl text-foreground mb-1">Transaction Sent</h2>
          <p className="text-sm text-muted-foreground">
            {parseFloat(amount).toLocaleString()} LinkUSD sent
          </p>
        </div>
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
        <h1 className="text-2xl font-light tracking-tight">Send LinkUSD</h1>
      </div>

      <Card className="bg-card/50 border-red-500/8">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ArrowUpRight className="w-4 h-4 text-red-400/60" />
            Transfer Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Recipient Address
            </label>
            <Input
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              placeholder="0xOrb..."
              className="bg-white/[0.03] border-red-500/15 font-mono text-sm"
            />
          </div>

          {contacts && contacts.length > 0 && (
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
                Or select a contact
              </p>
              <div className="flex flex-wrap gap-2">
                {contacts.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => setToAddress(c.address)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono border transition-all ${
                      toAddress === c.address
                        ? "border-red-500/40 bg-red-500/10 text-red-300"
                        : "border-border/50 text-muted-foreground hover:border-red-500/20"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Amount (LinkUSD)
            </label>
            <div className="relative">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-white/[0.03] border-red-500/15 font-mono text-lg pr-24"
                step="0.01"
                min="0"
              />
              <button
                onClick={() =>
                  wallet && setAmount(wallet.balance.toString())
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-red-400/60 hover:text-red-300 font-mono"
              >
                MAX
              </button>
            </div>
            {wallet && (
              <p className="text-xs text-muted-foreground mt-1.5 font-mono">
                Balance: {wallet.balance.toLocaleString()} LinkUSD
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Note (optional)
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this for?"
              className="bg-white/[0.03] border-red-500/15 text-sm"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <Button
            onClick={handleSend}
            disabled={sending}
            className="w-full bg-red-600 hover:bg-red-500 text-white py-5"
          >
            {sending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ArrowUpRight className="w-4 h-4 mr-1.5" />
                Send LinkUSD
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
