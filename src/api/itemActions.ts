const MOCK_DELAY_MS = 600;

const MOCK_FAIL_CHANCE = 0.2;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockRequest(): Promise<void> {
  await delay(MOCK_DELAY_MS);
  if (__DEV__ && Math.random() < MOCK_FAIL_CHANCE) {
    throw new Error('Mock network failure');
  }
}

export const itemActionsApi = {
  async like(_productId: number): Promise<void> {
    await mockRequest();
  },

  async unlike(_productId: number): Promise<void> {
    await mockRequest();
  },

  async bookmark(_productId: number): Promise<void> {
    await mockRequest();
  },

  async unbookmark(_productId: number): Promise<void> {
    await mockRequest();
  },
};
