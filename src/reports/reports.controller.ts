import { Controller, Get, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(CacheInterceptor)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('sales-summary')
  @Roles('admin', 'manager')
  async getSalesSummary(@Query('startDate') startDate: string, @Query('endDate') endDate: string) {
    return this.reportsService.getSalesSummary(startDate, endDate);
  }

  @Get('inventory-status')
  @Roles('admin', 'manager')
  async getInventoryStatus() {
    return this.reportsService.getInventoryStatus();
  }

  @Get('transactions')
  @Roles('admin', 'manager')
  async getTransactions() {
    return this.reportsService.getTransactions();
  }
}
