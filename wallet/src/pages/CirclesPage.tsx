import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  CircleDot,
  Plus,
  UserPlus,
  Users,
} from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const CIRCLE_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
];

function CreateCircleDialog() {
  const createCircle = useMutation(api.wallet.createCircle);
  const [name, setName] = useState("");
  const [color, setColor] = useState(CIRCLE_COLORS[0]);
  const [open, setOpen] = useState(false);

  const handleCreate = useCallback(async () => {
    if (!name.trim()) return;
    await createCircle({ name: name.trim(), color });
    setName("");
    setOpen(false);
  }, [name, color, createCircle]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="border-red-500/20 text-red-200 hover:bg-red-500/10"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Circle
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-red-500/15">
        <DialogHeader>
          <DialogTitle>Create Circle</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Circle Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Family, Friends, Work..."
              className="bg-white/[0.03] border-red-500/15"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2 block">
              Color
            </label>
            <div className="flex gap-2">
              {CIRCLE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === c ? "scale-110 ring-2 ring-offset-2 ring-offset-card ring-red-500" : ""
                  }`}
                  style={{
                    backgroundColor: c,
                  }}
                />
              ))}
            </div>
          </div>
          <Button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="w-full bg-red-600 hover:bg-red-500 text-white"
          >
            Create Circle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddMemberDialog({ circleId }: { circleId: Id<"circles"> }) {
  const addMember = useMutation(api.wallet.addMemberToCircle);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [open, setOpen] = useState(false);

  const handleAdd = useCallback(async () => {
    if (!name.trim() || !address.trim()) return;
    await addMember({
      circleId,
      name: name.trim(),
      address: address.trim(),
    });
    setName("");
    setAddress("");
    setOpen(false);
  }, [name, address, circleId, addMember]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.08] flex items-center justify-center transition-colors">
          <UserPlus className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-card border-red-500/15">
        <DialogHeader>
          <DialogTitle>Add Member</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
              className="bg-white/[0.03] border-red-500/15"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Wallet Address
            </label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="0xOrb..."
              className="bg-white/[0.03] border-red-500/15 font-mono text-sm"
            />
          </div>
          <Button
            onClick={handleAdd}
            disabled={!name.trim() || !address.trim()}
            className="w-full bg-red-600 hover:bg-red-500 text-white"
          >
            Add to Circle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function CirclesPage() {
  const circles = useQuery(api.wallet.getCircles);
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-light tracking-tight">Your Circles</h1>
        </div>
        <CreateCircleDialog />
      </div>

      <p className="text-sm text-muted-foreground max-w-md">
        Circles are your trusted groups on OrbiSphere. They form the overlapping
        mesh that powers the network. Build them manually or import contacts.
      </p>

      {circles && circles.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {circles.map((circle) => (
            <Card key={circle._id} className="bg-card/50 border-red-500/8 overflow-hidden">
              <div className="h-1" style={{ backgroundColor: circle.color }} />
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CircleDot
                      className="w-4 h-4"
                      style={{ color: circle.color }}
                    />
                    {circle.name}
                  </div>
                  <AddMemberDialog circleId={circle._id} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {circle.members.length > 0 ? (
                  <div className="space-y-2">
                    {circle.members.map((m, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 py-1.5"
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white"
                          style={{ backgroundColor: circle.color + "40" }}
                        >
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {m.name}
                          </p>
                          <p className="text-xs font-mono text-muted-foreground truncate">
                            {m.address}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Users className="w-6 h-6 mx-auto mb-1.5 text-muted-foreground/30" />
                    <p className="text-xs text-muted-foreground">
                      No members yet
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card/50 border-red-500/8">
          <CardContent className="py-12 text-center">
            <Users className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-muted-foreground mb-1">No circles yet</p>
            <p className="text-xs text-muted-foreground/60">
              Create your first circle to start building your network
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
