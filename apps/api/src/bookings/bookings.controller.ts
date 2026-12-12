import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../auth/decorators/current-user.decorator";
import { BookingsService } from "./bookings.service";

@ApiTags("bookings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("api/bookings")
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get("me")
  @ApiOperation({ summary: "List the logged-in user's bookings" })
  mine(@CurrentUser() user: RequestUser) { return this.bookings.listMine(user.id); }

  @Post(":id/cancel")
  @ApiOperation({ summary: "Cancel one of your bookings" })
  cancel(@Param("id") id: string, @CurrentUser() user: RequestUser) { return this.bookings.cancel(user.id, id); }
}
