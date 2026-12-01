import { DiscordGlyph } from "@/components/ui/DiscordGlyph";
import { InstagramGlyph } from "@/components/ui/InstagramGlyph";
import { XGlyph } from "@/components/ui/XGlyph";
import type { SocialKey } from "@/data/site";

export function SocialIcon({
  name,
  size = 16,
  className,
}: {
  name: SocialKey;
  size?: number;
  className?: string;
}) {
  if (name === "instagram") {
    return <InstagramGlyph size={size} className={className} />;
  }

  if (name === "x") {
    return <XGlyph size={size} className={className} />;
  }

  return <DiscordGlyph size={size} className={className} />;
}
