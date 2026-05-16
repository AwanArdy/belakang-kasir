import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { SyncService } from './sync.service';
import { PushDto } from './dto/sync.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('pull')
  async pull(@Query('last_sync') lastSync: string, @Request() req) {
    return this.syncService.pull(req.user.outlet_id, lastSync);
  }

  @Post('push')
  async push(@Body() pushDto: PushDto, @Request() req) {
    return this.syncService.push(req.user.outlet_id, pushDto);
  }
}
