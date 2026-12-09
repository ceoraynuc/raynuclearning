import { Badge } from "@/components/ui/badge";
import type { EventItem } from "@/lib/api/types";

export const eventTypeLabel = { prepathon: "Prepathon", mockathon: "Mockathon" } as const;

export function EventStatusBadge({ status }: { status: EventItem["status"] }) {
  if (status === "live")
    return (
      <Badge variant="danger">
        <span className="relative mr-0.5 flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-danger" />
        </span>
        Live now
      </Badge>
    );
  if (status === "upcoming") return <Badge variant="outline">Upcoming</Badge>;
  return <Badge>Finished</Badge>;
}
