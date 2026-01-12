/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('react-native', () => {
  const ReactNative = jest.requireActual('react-native');

  ReactNative.NativeModules.APMBridgeModule = {
    unlockService: jest.fn(),
    setTokenSync: jest.fn(),
    addListener: jest.fn(),
    removeListeners: jest.fn(),
  };

  return ReactNative;
});

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(),
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
