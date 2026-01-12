import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  StatusBar,
  NativeModules,
  NativeEventEmitter,
  TouchableOpacity,
} from 'react-native';
import {Wallet, Info, CheckCircle2, CreditCard} from 'lucide-react-native';

import {SecureStore} from './src/services/SecureStore';
import {MockApi} from './src/services/MockApi';
import SlideToPay from './src/components/SlideToPay';
import PulseAnimation from './src/components/PulseAnimation';

const {APMBridgeModule} = NativeModules;
const bridgeEmitter = new NativeEventEmitter(APMBridgeModule);

const App = () => {
  const [balance, setBalance] = useState<number>(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [status, setStatus] = useState('Wait for Unlock');
  const [showSummary, setShowSummary] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);

  const fetchBalance = useCallback(async () => {
    const bal = await MockApi.getBalance();
    setBalance(bal);
  }, []);

  const refreshScannerToken = useCallback(async () => {
    const token = await MockApi.fetchPaymentToken();
    await SecureStore.saveToken(token);
    APMBridgeModule.setTokenSync(token);
  }, []);

  useEffect(() => {
    fetchBalance();
    refreshScannerToken();

    const tapSubscription = bridgeEmitter.addListener('onTapDetected', () => {
      console.log('Tap detected!');
    });

    const deactivatedSubscription = bridgeEmitter.addListener('onDeactivated', () => {
      console.log('Tap finished / deactivated');
      if (isUnlocked) {
        setLastTransaction({
          amount: 50,
          date: new Date().toLocaleTimeString(),
          token: '**** **** **** 4242'
        });
        setShowSummary(true);
        setIsUnlocked(false);
        setStatus('Tap Complete');
      }
    });

    const lockedSubscription = bridgeEmitter.addListener('onServiceLocked', () => {
      setIsUnlocked(false);
      setStatus('Ready to Tap');
    });

    return () => {
      tapSubscription.remove();
      deactivatedSubscription.remove();
      lockedSubscription.remove();
    };
  }, [fetchBalance, refreshScannerToken, isUnlocked]);

  const handleUnlock = async () => {
    setIsUnlocked(true);
    setStatus('Ready to Tap');
    APMBridgeModule.unlockService(30000);
  };

  const closeSummary = () => {
    setShowSummary(false);
    setStatus('Wait for Unlock');
    fetchBalance();
    refreshScannerToken();
  };

  if (showSummary) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.summaryContainer}>
          <CheckCircle2 size={80} color="#34C759" />
          <Text style={styles.summaryTitle}>Payment Successful</Text>
          <View style={styles.receipt}>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Amount</Text>
              <Text style={styles.receiptValue}>$45.50</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Time</Text>
              <Text style={styles.receiptValue}>{lastTransaction?.date}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Method</Text>
              <Text style={styles.receiptValue}>APM Wallet</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.doneButton} onPress={closeSummary}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={{flex: 1}}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>APM Wallet</Text>
          <TouchableOpacity style={styles.iconButton}>
            <Info size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Wallet size={32} color="#FFFFFF" />
              <Text style={styles.cardType}>Private-Loop</Text>
            </View>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceValue}>${balance.toFixed(2)}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.cardNumber}>**** **** **** 4242</Text>
              <CreditCard size={24} color="#FFFFFF" opacity={0.5} />
            </View>
          </View>
        </View>

        <View style={styles.statusContainer}>
          <PulseAnimation active={isUnlocked} />
          <Text style={[styles.statusText, isUnlocked && styles.statusActive]}>
            {status}
          </Text>
          {isUnlocked && (
            <Text style={styles.timerHint}>Unlocked for 30s</Text>
          )}
        </View>

        {!isUnlocked && (
          <SlideToPay onUnlock={handleUnlock} isUnlocked={isUnlocked} />
        )}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    paddingHorizontal: 24,
    marginTop: 20,
  },
  card: {
    height: 200,
    backgroundColor: '#007AFF',
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardType: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    marginTop: 10,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    letterSpacing: 2,
  },
  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: '#888888',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
  },
  statusActive: {
    color: '#34C759',
  },
  timerHint: {
    color: '#555555',
    fontSize: 12,
    marginTop: 4,
  },
  summaryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
  },
  receipt: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 24,
    marginTop: 40,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  receiptLabel: {
    color: '#888888',
    fontSize: 16,
  },
  receiptValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  doneButton: {
    width: '100%',
    height: 60,
    backgroundColor: '#007AFF',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default App;
