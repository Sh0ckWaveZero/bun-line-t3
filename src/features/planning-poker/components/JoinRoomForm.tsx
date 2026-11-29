import { useState, type FormEvent } from "react";
import { PixelEye, PixelLogin } from "@/features/planning-poker/components/pixel-icons";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PokerCheckbox as Checkbox } from "./PokerCheckbox";
import { PokerSubmitButton } from "./PokerSubmitButton";
import { PokerInput as Input } from "./PokerInput";
import { Label } from "@/components/ui/label";
import { POKER_LIMITS } from "../constants";
import { useSavedName } from "../hooks/usePokerStorage";

interface JoinRoomFormProps {
  isBusy: boolean;
  onJoin: (name: string, role: "voter" | "spectator") => void;
}

export const JoinRoomForm = ({ isBusy, onJoin }: JoinRoomFormProps) => {
  // seed จาก localStorage ผ่าน external store (null = ยังไม่พิมพ์เอง → ใช้ค่าที่เคยใช้)
  const savedName = useSavedName();
  const [typedName, setTypedName] = useState<string | null>(null);
  const [isSpectator, setIsSpectator] = useState(false);
  const name = typedName ?? savedName;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onJoin(trimmed, isSpectator ? "spectator" : "voter");
  };

  return (
    <Card>
      <CardHeader>
        <h2 id="poker-join-heading" className="text-base leading-none font-semibold tracking-tight">
          Join the room to vote
        </h2>
      </CardHeader>
      <CardContent>
        <form id="poker-join-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="poker-join-name">Display name</Label>
            <Input
              id="poker-join-name"
              value={name}
              onChange={(event) => setTypedName(event.target.value)}
              maxLength={POKER_LIMITS.nameMaxLength}
              placeholder="e.g. Somchai"
              autoComplete="nickname"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="poker-join-spectator"
              checked={isSpectator}
              onCheckedChange={(checked) => setIsSpectator(checked === true)}
            />
            <Label
              htmlFor="poker-join-spectator"
              className="flex items-center gap-1.5"
            >
              <PixelEye className="h-4 w-4" aria-hidden="true" />
              Just watching (no vote)
            </Label>
          </div>
          <PokerSubmitButton
            type="submit"
            id="poker-join-submit"
            disabled={isBusy || !name.trim()}
            className="w-full"
          >
            <PixelLogin aria-hidden="true" />
            Join room
          </PokerSubmitButton>
        </form>
      </CardContent>
    </Card>
  );
};
