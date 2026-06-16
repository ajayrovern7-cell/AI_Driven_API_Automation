import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

/**
 * Test Configuration (.env based)
 * Loads variables strictly from .env.[TEST_ENV] or .env
 */

const ENV = process.env.TEST_ENV || 'qa';

// Dynamically load the correct .env file based on the environment
const envPath = path.resolve(__dirname, `.env.${ENV}`);
const defaultEnvPath = path.resolve(__dirname, '.env');

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, override: true });
} else if (fs.existsSync(defaultEnvPath)) {
  dotenv.config({ path: defaultEnvPath });
}

// 🧠 Dynamic State Manager: Reads captured API IDs dynamically
const getDynamicState = (key: string, fallback: string | number) => {
  const STATE_FILE = path.join(__dirname, '.dynamic-state.json');
  if (fs.existsSync(STATE_FILE)) {
    const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
    if (state[key]) return state[key];
  }
  return fallback;
};

export const testConfig = {
  // Environment Context
  environment: ENV,

  // API Endpoints
  admin: {
    baseUrl: process.env.ADMIN_BASE_URL || 'https://hrms-admin.senecaglobal.in',
  },
  employee: {
    baseUrl: process.env.EMPLOYEE_BASE_URL || 'https://hrms-employee.senecaglobal.in',
  },
  project: {
    baseUrl: process.env.PROJECT_BASE_URL || 'https://hrms-project.senecaglobal.in',
  },
  trello: {
    baseUrl: process.env.TRELLO_BASE_URL || 'https://api.trello.com',
    apiKey: process.env.TRELLO_API_KEY || 'your_trello_api_key_here',
    apiToken: process.env.TRELLO_API_TOKEN || 'your_trello_api_token_here',
  },
  petstore: {
    baseUrl: process.env.PETSTORE_BASE_URL || 'https://petstore.swagger.io',
  },

  // User Credentials (for parametrization)
  users: {
    validUser: process.env.VALID_USER || 'ajay.nallabothula@senecaglobal.com',
    invalidUser: process.env.INVALID_USER || 'invalid.user@example.com',
    adminUser: process.env.ADMIN_USER || 'admin@senecaglobal.com',
  },

  // Employee/Project IDs (for parametrization)
  testData: {
    employeeId: parseInt(process.env.EMPLOYEE_ID || '51'),
    invalidEmployeeId: parseInt(process.env.INVALID_EMPLOYEE_ID || '999'),
    projectId: process.env.PROJECT_ID || '1',
    invalidProjectId: process.env.INVALID_PROJECT_ID || 'invalid',
    get trelloBoardId() { return getDynamicState('TRELLO_BOARD_ID', process.env.TRELLO_BOARD_ID || 'your_trello_board_id_here'); },
    get trelloListId() { return getDynamicState('TRELLO_LIST_ID', process.env.TRELLO_LIST_ID || 'your_trello_list_id_here'); },
    get trelloCardId() { return getDynamicState('TRELLO_CARD_ID', process.env.TRELLO_CARD_ID || 'your_trello_card_id_here'); },
  },

  // Date Range Parameters
  dateParams: {
    fromDate: process.env.FROM_DATE || '2026-05-01',
    toDate: process.env.TO_DATE || '2026-05-20',
    employeeName: process.env.EMPLOYEE_NAME || 'ajay nallabothula',
    employeeCode: process.env.EMPLOYEE_CODE || 'N0252',
  },

  // HTTP Status Codes (for parametrization)
  statusCodes: {
    success: parseInt(process.env.SUCCESS_STATUS || '200'),
    created: parseInt(process.env.CREATED_STATUS || '201'),
    badRequest: parseInt(process.env.BAD_REQUEST_STATUS || '400'),
    unauthorized: parseInt(process.env.UNAUTHORIZED_STATUS || '401'),
    forbidden: parseInt(process.env.FORBIDDEN_STATUS || '403'),
    notFound: parseInt(process.env.NOT_FOUND_STATUS || '404'),
  },

  // Test Execution Params
  execution: {
    verbose: process.env.VERBOSE === 'true',
    timeout: parseInt(process.env.TEST_TIMEOUT || '30000'),
    retries: parseInt(process.env.RETRIES || '0'),
  },
};

// Log configuration (useful for debugging)
if (testConfig.execution.verbose) {
  console.log('📋 Test Configuration Loaded:');
  console.log('Admin Base URL:', testConfig.admin.baseUrl);
  console.log('Valid User:', testConfig.users.validUser);
  console.log('Employee ID:', testConfig.testData.employeeId);
  console.log('From Date:', testConfig.dateParams.fromDate);
}
