import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'apm_payment_token';

export const SecureStore = {
  saveToken: async (token: string): Promise<void> => {
    await Keychain.setGenericPassword(TOKEN_KEY, token, {
      service: TOKEN_KEY,
    });
  },

  getToken: async (): Promise<string | null> => {
    const credentials = await Keychain.getGenericPassword({
      service: TOKEN_KEY,
    });
    if (credentials) {
      return credentials.password;
    }
    return null;
  },

  clearToken: async (): Promise<void> => {
    await Keychain.resetGenericPassword({
      service: TOKEN_KEY,
    });
  }
};
