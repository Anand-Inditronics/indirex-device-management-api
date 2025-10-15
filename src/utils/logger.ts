import { config } from '../config/env';

type LogLevel = 'info' | 'error' | 'warn' | 'debug';

export class Logger {
  private static isDevelopment(): boolean {
    return config.nodeEnv === 'development';
  }

  static log(level: LogLevel, message: string, meta?: Record<string, any>) {
    if (!this.isDevelopment()) return;

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}${
      meta ? ` ${JSON.stringify(meta)}` : ''
    }`;
    switch (level) {
      case 'error':
        console.error(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      default:
        console.log(logMessage);
        break;
    }
  }

  static info(message: string, meta?: Record<string, any>) {
    this.log('info', message, meta);
  }

  static error(message: string, meta?: Record<string, any>) {
    this.log('error', message, meta);
  }

  static warn(message: string, meta?: Record<string, any>) {
    this.log('warn', message, meta);
  }

  static debug(message: string, meta?: Record<string, any>) {
    this.log('debug', message, meta);
  }
}