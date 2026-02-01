import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Circle as SvgCircle, Path } from 'react-native-svg';

type FaceExpression = 'idle' | 'talking' | 'thinking' | 'happy' | 'listening';

interface AIFaceProps {
  expression?: FaceExpression;
  size?: number;
}

export function AIFace({ expression = 'idle', size = 120 }: AIFaceProps) {
  const eyeLeftAnim = useRef(new Animated.Value(0)).current;
  const eyeRightAnim = useRef(new Animated.Value(0)).current;
  const browLeftAnim = useRef(new Animated.Value(0)).current;
  const browRightAnim = useRef(new Animated.Value(0)).current;
  const mouthAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const blinkLoop = () => {
      const delay = 2000 + Math.random() * 3000;
      setTimeout(() => {
        Animated.sequence([
          Animated.timing(blinkAnim, {
            toValue: 0.1,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(blinkAnim, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ]).start(() => blinkLoop());
      }, delay);
    };
    blinkLoop();
  }, [blinkAnim]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -4,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 4,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [floatAnim]);

  useEffect(() => {
    if (expression === 'talking') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(mouthAnim, {
            toValue: 1,
            duration: 150,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(mouthAnim, {
            toValue: 0,
            duration: 150,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.03,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (expression === 'thinking') {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(eyeLeftAnim, {
              toValue: -5,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(eyeRightAnim, {
              toValue: -5,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(eyeLeftAnim, {
              toValue: 5,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(eyeRightAnim, {
              toValue: 5,
              duration: 1200,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(eyeLeftAnim, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(eyeRightAnim, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();

      Animated.timing(browLeftAnim, { toValue: -3, duration: 300, useNativeDriver: true }).start();
      Animated.timing(browRightAnim, { toValue: -3, duration: 300, useNativeDriver: true }).start();
    } else if (expression === 'listening') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (expression === 'happy') {
      Animated.timing(browLeftAnim, { toValue: -4, duration: 200, useNativeDriver: true }).start();
      Animated.timing(browRightAnim, { toValue: -4, duration: 200, useNativeDriver: true }).start();
    } else {
      mouthAnim.setValue(0);
      pulseAnim.setValue(1);
      browLeftAnim.setValue(0);
      browRightAnim.setValue(0);
      eyeLeftAnim.setValue(0);
      eyeRightAnim.setValue(0);
    }

    return () => {
      mouthAnim.stopAnimation();
      pulseAnim.stopAnimation();
      eyeLeftAnim.stopAnimation();
      eyeRightAnim.stopAnimation();
    };
  }, [expression, mouthAnim, pulseAnim, eyeLeftAnim, eyeRightAnim, browLeftAnim, browRightAnim]);

  const scale = size / 120;
  const eyeSpacing = 28 * scale;

  const mouthScale = mouthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const featureColor = '#3D3D3D';
  const eyeSize = 6 * scale;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{ translateY: floatAnim }],
        },
      ]}
    >
      <View style={[styles.shadowOuter, { width: size * 1.1, height: size * 0.15, borderRadius: size * 0.5 }]} />
      
      <Animated.View
        style={[
          styles.container,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="faceGradient" cx="35%" cy="30%" rx="60%" ry="60%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="50%" stopColor="#F8F6F4" stopOpacity="1" />
              <Stop offset="100%" stopColor="#E8E4E0" stopOpacity="1" />
            </RadialGradient>
            <RadialGradient id="innerShadow" cx="50%" cy="80%" rx="50%" ry="30%">
              <Stop offset="0%" stopColor="#D0CCC8" stopOpacity="0.4" />
              <Stop offset="100%" stopColor="#D0CCC8" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="highlight" cx="30%" cy="25%" rx="30%" ry="30%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <SvgCircle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill="url(#faceGradient)" />
          <SvgCircle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill="url(#innerShadow)" />
          <SvgCircle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill="url(#highlight)" />
        </Svg>

        <View style={styles.faceContainer}>
          <View style={[styles.eyesContainer, { gap: eyeSpacing, marginBottom: 12 * scale }]}>
            <Animated.View
              style={[
                {
                  transform: [
                    { translateX: eyeLeftAnim },
                    { scaleY: blinkAnim },
                  ],
                },
              ]}
            >
              <View
                style={{
                  width: eyeSize,
                  height: eyeSize,
                  borderRadius: eyeSize / 2,
                  backgroundColor: featureColor,
                }}
              />
            </Animated.View>
            <Animated.View
              style={[
                {
                  transform: [
                    { translateX: eyeRightAnim },
                    { scaleY: blinkAnim },
                  ],
                },
              ]}
            >
              <View
                style={{
                  width: eyeSize,
                  height: eyeSize,
                  borderRadius: eyeSize / 2,
                  backgroundColor: featureColor,
                }}
              />
            </Animated.View>
          </View>

          <Animated.View
            style={[
              {
                transform: [{ scaleY: mouthScale }],
              },
            ]}
          >
            <Svg width={28 * scale} height={14 * scale}>
              <Path
                d={`M 2 2 Q ${14 * scale} ${14 * scale} ${26 * scale} 2`}
                stroke={featureColor}
                strokeWidth={2 * scale}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Animated.View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shadowOuter: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8B7E74',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  faceContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  eyesContainer: {
    flexDirection: 'row',
  },
});
