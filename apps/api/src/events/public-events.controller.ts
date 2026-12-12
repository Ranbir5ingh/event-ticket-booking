import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { EventsService } from "./events.service";
import { SearchEventsDto } from "./dto/search-events.dto";

/**
 * Read-only storefront view of upcoming events for signed-out visitors.
 *
 * The assessment keeps `/api/events/*` protected, so that contract is unchanged.
 * This is a separate, deliberately tiny read-only surface (no booking, no writes)
 * so the landing page can show the live board before sign-in.
 */
@ApiTags("public")
@Controller("api/public/events")
export class PublicEventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  @ApiOperation({ summary: "Upcoming events, read-only preview (no auth)" })
  list() { return this.events.listUpcoming(); }

  @Get("search")
  @ApiOperation({ summary: "Search upcoming events, read-only preview (no auth)" })
  search(@Query() dto: SearchEventsDto) { return this.events.search(dto); }
}
