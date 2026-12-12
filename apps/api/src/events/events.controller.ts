import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser, RequestUser } from "../auth/decorators/current-user.decorator";
import { EventsService } from "./events.service";
import { BookingsService } from "../bookings/bookings.service";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { AddSeatsDto } from "./dto/add-seats.dto";
import { SearchEventsDto } from "./dto/search-events.dto";
import { BookTicketsDto } from "../bookings/dto/book-tickets.dto";

@ApiTags("events")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("api/events")
export class EventsController {
  constructor(private readonly events: EventsService, private readonly bookings: BookingsService) {}

  @Get()
  @ApiOperation({ summary: "List upcoming events" })
  list() { return this.events.listUpcoming(); }

  @Get("search")
  @ApiOperation({ summary: "Search events by name, venue, category, date and price" })
  search(@Query() dto: SearchEventsDto) { return this.events.search(dto); }

  @Post()
  @Roles("ADMIN")
  @ApiOperation({ summary: "Create an event (admin)" })
  create(@Body() dto: CreateEventDto) { return this.events.create(dto); }

  @Put(":id")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Update an event (admin)" })
  update(@Param("id") id: string, @Body() dto: UpdateEventDto) { return this.events.update(id, dto); }

  @Delete(":id")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Delete an event (admin)" })
  async remove(@Param("id") id: string) { await this.events.remove(id); return { success: true }; }

  @Post(":id/add-seats")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Add seats to an event (admin)" })
  addSeats(@Param("id") id: string, @Body() dto: AddSeatsDto) { return this.events.addSeats(id, dto.seats); }

  @Post(":id/book")
  @ApiOperation({ summary: "Book tickets for an event" })
  book(@Param("id") id: string, @Body() dto: BookTicketsDto, @CurrentUser() user: RequestUser) {
    return this.bookings.book(user.id, id, dto.tickets);
  }
}
