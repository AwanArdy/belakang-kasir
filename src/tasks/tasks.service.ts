import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, Interval } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  handleDailyReports() {
    this.logger.debug('Running daily report generation task...');
    // Logika untuk generate laporan harian, prediksi AI, dll.
  }

  @Interval(60000) // Every 1 minute
  handleBackgroundTasks() {
    this.logger.debug('Checking database for pending background tasks (Email, Notifications, AI)...');
    // Polling database untuk task yang statusnya 'pending'
  }

  @Cron('0 */6 * * *') // Every 6 hours
  handleLowStockCheck() {
    this.logger.debug('Running low stock check and AI inventory prediction...');
  }
}
