import { test, expect } from '@playwright/test';
import { testConfig } from '../test-config';

/**
 * Parametrized API Tests using Environment Variables
 * Run with different parameters without changing code
 */

test.describe('Parametrized Employee Tests', () => {
  
  // Test 1: GET employee by valid ID (can be parametrized)
  test('GET employee by ID - valid ID', async ({ request }) => {
    const employeeId = testConfig.testData.employeeId; // 51 or set via env
    const url = `${testConfig.employee.baseUrl}/employee/api/v1/AssociateExit/GetByEmployeeId/${employeeId}`;
    
    const response = await request.get(url, {
      headers: {
        'username': testConfig.users.validUser,
        'accept': 'application/json, text/plain, */*',
      },
      params: {
        isDecryptReq: 'true',
      },
    });

    console.log(`✅ Testing Employee ID: ${employeeId}`);
    expect(response.status()).toBe(testConfig.statusCodes.success);
    expect(response.ok()).toBeTruthy();
  });

  // Test 2: GET employee by invalid ID (negative test - can be parametrized)
  test('GET employee by ID - invalid ID', async ({ request }) => {
    const invalidId = testConfig.testData.invalidEmployeeId; // 999 or set via env
    const url = `${testConfig.employee.baseUrl}/employee/api/v1/AssociateExit/GetByEmployeeId/${invalidId}`;
    
    const response = await request.get(url, {
      headers: {
        'username': testConfig.users.validUser,
        'accept': 'application/json, text/plain, */*',
      },
    });

    console.log(`❌ Testing Invalid Employee ID: ${invalidId}`);
    expect(response.status()).toBe(testConfig.statusCodes.notFound);
  });

  // Test 3: POST with different users (parametrized by user)
  test('POST attendance report - valid user', async ({ request }) => {
    const url = `${testConfig.employee.baseUrl}/employee/api/v1/BioMetricAttendance/GetAttendanceSummaryReport`;
    
    const response = await request.post(url, {
      headers: {
        'username': testConfig.users.validUser,
        'accept': 'application/json, text/plain, */*',
        'content-type': 'application/json',
      },
      data: {
        FromDate: testConfig.dateParams.fromDate,
        ToDate: testConfig.dateParams.toDate,
        EmployeeName: testConfig.dateParams.employeeName,
        EmployeeCode: testConfig.dateParams.employeeCode,
        EmployeeId: testConfig.testData.employeeId,
        ManagerName: testConfig.dateParams.employeeName,
        RoleName: 'Associate',
      },
    });

    console.log(`✅ Testing with User: ${testConfig.users.validUser}`);
    expect(response.status()).toBe(testConfig.statusCodes.success);
  });

  // Test 4: POST with invalid user (negative test)
  test('POST attendance report - invalid user', async ({ request }) => {
    const url = `${testConfig.employee.baseUrl}/employee/api/v1/BioMetricAttendance/GetAttendanceSummaryReport`;
    
    const response = await request.post(url, {
      headers: {
        'username': testConfig.users.invalidUser,
        'accept': 'application/json, text/plain, */*',
        'content-type': 'application/json',
      },
      data: {
        FromDate: testConfig.dateParams.fromDate,
        ToDate: testConfig.dateParams.toDate,
        EmployeeId: testConfig.testData.employeeId,
      },
    });

    console.log(`❌ Testing with Invalid User: ${testConfig.users.invalidUser}`);
    expect(response.status()).toBe(testConfig.statusCodes.unauthorized);
  });

  // Test 5: Test with different date ranges (parametrized)
  test('GET attendance with parametrized dates', async ({ request }) => {
    const url = `${testConfig.employee.baseUrl}/employee/api/v1/BioMetricAttendance/GetAttendanceSummaryReport`;
    
    const response = await request.post(url, {
      headers: {
        'username': testConfig.users.validUser,
        'content-type': 'application/json',
      },
      data: {
        FromDate: testConfig.dateParams.fromDate,
        ToDate: testConfig.dateParams.toDate,
        EmployeeId: testConfig.testData.employeeId,
      },
    });

    console.log(`📅 Date Range: ${testConfig.dateParams.fromDate} to ${testConfig.dateParams.toDate}`);
    expect(response.status()).toBe(testConfig.statusCodes.success);
  });

});
