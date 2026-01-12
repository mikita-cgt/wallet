export const MockApi = {
  fetchPaymentToken: async (): Promise<string> => {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    return `TOKEN_${Math.random().toString(36).substring(2, 10).toUpperCase()}_${Date.now()}`;
  },
  
  getBalance: async (): Promise<number> => {
    return 1250;
  }
};
