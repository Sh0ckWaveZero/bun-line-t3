import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { playPokerSubmitSound } from "../hooks/useVoteSound";

export const PokerSubmitButton = ({
  onClick,
  ...props
}: ComponentProps<typeof Button>) => (
  <Button
    {...props}
    data-poker-submit-sound="true"
    onClick={(event) => {
      playPokerSubmitSound();
      onClick?.(event);
    }}
  />
);
