// Utility file for creating loggers with standardized formatting and features
import fs from 'fs';
import path from 'path';
import { createWriteStream } from 'fs';
import { fileURLToPath } from 'url';

// Constants
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

// Configuration
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const LOG_TO_CONSOLE = process.env.LOG_TO_CONSOLE !== 'false';
const LOG_TO_FILE = process.env.LOG_TO_FILE === 'true';
const LOG_DIR = process.env.LOG_DIR || 'logs';

// Create log directory if it doesn't exist and we're logging to file
if (LOG_TO_FILE) {
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const logDir = path.join(__dirname, '..', LOG_DIR);
    
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  } catch (error) {
    console.error('Failed to create log directory:', error);
  }
}

/**
 * Format log message with timestamp, level, module, and data
 */
const formatLogMessage = (level, module, message, data) => {
  const timestamp = new Date().toISOString();
  const dataString = data ? ` ${JSON.stringify(data)}` : '';
  return `${timestamp} [${level}] [${module}] ${message}${dataString}`;
};

/**
 * Get the configured log level as numeric value
 */
const getConfiguredLogLevel = () => {
  const logLevel = (LOG_LEVEL || '').toUpperCase();
  return LOG_LEVELS[logLevel] !== undefined ? LOG_LEVELS[logLevel] : LOG_LEVELS.INFO;
};

/**
 * Create a logger for a specific module
 * @param {string} module - The module name or identifier
 * @returns {Object} - Logger object with log level methods
 */
export const createLogger = (module) => {
  const configuredLogLevel = getConfiguredLogLevel();
  
  // Optional file logger
  let fileLogger = null;
  if (LOG_TO_FILE) {
    try {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const logFile = path.join(__dirname, '..', LOG_DIR, `${module}.log`);
      fileLogger = createWriteStream(logFile, { flags: 'a' });
    } catch (error) {
      console.error(`Failed to create file logger for ${module}:`, error);
    }
  }

  /**
   * Log a message at a specific level
   */
  const log = (level, message, data) => {
    const levelValue = LOG_LEVELS[level.toUpperCase()];
    
    // Skip if log level is too verbose
    if (levelValue > configuredLogLevel) {
      return;
    }
    
    const formattedMessage = formatLogMessage(level, module, message, data);
    
    // Log to console if enabled
    if (LOG_TO_CONSOLE) {
      if (level === 'ERROR') {
        console.error(formattedMessage);
      } else if (level === 'WARN') {
        console.warn(formattedMessage);
      } else {
        console.log(formattedMessage);
      }
    }
    
    // Log to file if enabled
    if (LOG_TO_FILE && fileLogger) {
      fileLogger.write(`${formattedMessage}\n`);
    }
  };

  // Return the logger object with methods for each log level
  return {
    error: (message, data) => log('ERROR', message, data),
    warn: (message, data) => log('WARN', message, data),
    info: (message, data) => log('INFO', message, data),
    debug: (message, data) => log('DEBUG', message, data),
    // Close the file logger if needed
    close: () => fileLogger?.end()
  };
};

// Default logger for general use
export const logger = createLogger('app');