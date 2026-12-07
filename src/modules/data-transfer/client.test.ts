import { describe, it, expect, vi } from 'vitest';
import { requestPersonalData } from './client';

// Mock the fetch function
global.fetch = vi.fn();

describe('requestPersonalData', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should call the new API endpoint with empty body', async () => {
    // Mock response
    const mockResponse = {
      message: {
        name: 'test-record'
      }
    };

    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    });

    const result = await requestPersonalData();

    expect(result).toEqual(mockResponse);
    
    // Verify that fetch was called with correct URL and method
    expect(fetch).toHaveBeenCalledWith(
      '/api/method/platform_core.api.privacy.request_personal_data',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}) // Empty body as required
      }
    );
  });

  it('should throw an error for non-OK response', async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 403
    });

    await expect(requestPersonalData()).rejects.toThrow('HTTP error! status: 403');
  });
});
