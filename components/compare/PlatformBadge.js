import { Badge } from "@/components/ui/badge";
import { getPlatformById } from "@/lib/platforms";
import { cn } from "@/lib/utils";

export default function PlatformBadge({ platform, platformName, className }) {
  const config = getPlatformById(platform);
  const label = config?.name || platformName || platform || "Store";

  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-semibold px-2.5 py-0.5",
        config?.bgClass || "bg-muted text-muted-foreground",
        className
      )}
    >
      {label}
    </Badge>
  );
}
