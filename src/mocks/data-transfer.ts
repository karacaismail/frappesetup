// Mock data transfer functions for testing

export const mockDataTransfer = {
  // Mock implementation of the new endpoint
  requestPersonalData: vi.fn().mockResolvedValue({
    message: {
      name: 'mock-record-name'
    }
  })
};
