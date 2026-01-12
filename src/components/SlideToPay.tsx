import React, {useRef, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  Animated,
  PanResponder,
} from 'react-native';
import {ChevronRight} from 'lucide-react-native';

const {width} = Dimensions.get('window');
const BUTTON_WIDTH = width - 40;
const SLIDE_SIZE = 60;
const FINAL_VALUE = BUTTON_WIDTH - SLIDE_SIZE - 10;

interface SlideToPayProps {
  onUnlock: () => void;
  isUnlocked: boolean;
}

const SlideToPay: React.FC<SlideToPayProps> = ({onUnlock, isUnlocked}) => {
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isUnlocked,
      onMoveShouldSetPanResponder: () => !isUnlocked,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx > 0 && gestureState.dx < FINAL_VALUE) {
          translateX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > FINAL_VALUE * 0.8) {
          Animated.spring(translateX, {
            toValue: FINAL_VALUE,
            useNativeDriver: true,
            bounciness: 0,
          }).start(() => {
            onUnlock();
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (!isUnlocked) {
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    }
  }, [isUnlocked, translateX]);

  const opacity = translateX.interpolate({
    inputRange: [0, FINAL_VALUE / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <Animated.Text style={[styles.text, {opacity}]}>
          SLIDE TO PAY
        </Animated.Text>
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.slide,
            {
              transform: [{translateX}],
            },
          ]}>
          <ChevronRight size={32} color="#FFFFFF" strokeWidth={3} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    width: '100%',
    marginVertical: 40,
  },
  track: {
    height: 70,
    backgroundColor: '#1A1A1A',
    borderRadius: 35,
    justifyContent: 'center',
    padding: 5,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333333',
  },
  text: {
    position: 'absolute',
    alignSelf: 'center',
    color: '#888888',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
  slide: {
    width: SLIDE_SIZE,
    height: SLIDE_SIZE,
    backgroundColor: '#007AFF',
    borderRadius: SLIDE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});

export default SlideToPay;
