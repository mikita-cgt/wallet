import {SecureStore} from '../SecureStore';
import * as Keychain from 'react-native-keychain';

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(),
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

describe('SecureStore', () => {
  const mockToken = 'test-token-456';
  const TOKEN_KEY = 'apm_payment_token';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should save token correctly', async () => {
    await SecureStore.saveToken(mockToken);
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(TOKEN_KEY, mockToken, {
      service: TOKEN_KEY,
    });
  });

  it('should retrieve token correctly', async () => {
    (Keychain.getGenericPassword as jest.Mock).mockResolvedValue({
      password: mockToken,
    });
    const token = await SecureStore.getToken();
    expect(token).toBe(mockToken);
    expect(Keychain.getGenericPassword).toHaveBeenCalledWith({
      service: TOKEN_KEY,
    });
  });

  it('should return null if no token exists', async () => {
    (Keychain.getGenericPassword as jest.Mock).mockResolvedValue(null);
    const token = await SecureStore.getToken();
    expect(token).toBeNull();
  });

  it('should clear token correctly', async () => {
    await SecureStore.clearToken();
    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: TOKEN_KEY,
    });
  });
});
