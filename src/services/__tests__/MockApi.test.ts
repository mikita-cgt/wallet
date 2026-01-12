import {MockApi} from '../MockApi';

describe('MockApi', () => {
  it('should fetch a token with correct format', async () => {
    const token = await MockApi.fetchPaymentToken();
    expect(token).toMatch(/^TOKEN_[A-Z0-9]+_\d+$/);
  });

  it('should return a balance', async () => {
    const balance = await MockApi.getBalance();
    expect(typeof balance).toBe('number');
    expect(balance).toBeGreaterThan(0);
  });
});
