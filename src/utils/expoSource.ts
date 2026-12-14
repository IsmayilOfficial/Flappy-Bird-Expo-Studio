import { PhysicsConfig } from '../types/game';

export interface ExpoFile {
  path: string;
  label: string;
  language: 'javascript' | 'json' | 'markdown';
  content: string;
}

export function generateExpoFiles(physics: PhysicsConfig): ExpoFile[] {
  const scaledGravity = Math.max(1, Math.round(physics.gravity * 6.8));
  const scaledJump = Math.max(24, Math.round(physics.jumpVelocity * 6.2));
  const scaledSpeed = Math.max(2, Math.round(physics.pipeSpeed * 1.8));
  const gap = Math.round(physics.pipeGap);
  const pipeWidth = Math.round(physics.pipeWidth);

  const appJs = `import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Bird from './components/Bird';
import Obstacles from './components/Obstacles';

export default function App() {
  const screenWidth = Dimensions.get('screen').width;
  const screenHeight = Dimensions.get('screen').height;
  const birdLeft = screenWidth / 2;

  const [birdBottom, setBirdBottom] = useState(screenHeight / 2);
  const [obstaclesLeft, setObstaclesLeft] = useState(screenWidth);
  const [obstaclesLeftTwo, setObstaclesLeftTwo] = useState(
    screenWidth + screenWidth / 2 + ${Math.round(pipeWidth / 2)}
  );
  const [obstaclesNegHeight, setObstaclesNegHeight] = useState(0);
  const [obstaclesNegHeightTwo, setObstaclesNegHeightTwo] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const gravity = ${scaledGravity};
  const obstacleWidth = ${pipeWidth};
  const obstacleHeight = 320;
  const gap = ${gap};
  const pipeSpeed = ${scaledSpeed};

  let gameTimerId;
  let obstaclesTimerId;
  let obstaclesTimerIdTwo;

  // Bird gravity loop
  useEffect(() => {
    if (birdBottom > 0) {
      gameTimerId = setInterval(() => {
        setBirdBottom((prev) => prev - gravity);
      }, 30);

      return () => clearInterval(gameTimerId);
    }
  }, [birdBottom]);

  // First pipe pair loop
  useEffect(() => {
    if (obstaclesLeft > -obstacleWidth) {
      obstaclesTimerId = setInterval(() => {
        setObstaclesLeft((left) => left - pipeSpeed);
      }, 30);

      return () => clearInterval(obstaclesTimerId);
    } else {
      setScore((prev) => prev + 1);
      setObstaclesLeft(screenWidth);
      setObstaclesNegHeight(-Math.random() * 120);
    }
  }, [obstaclesLeft]);

  // Second pipe pair loop
  useEffect(() => {
    if (obstaclesLeftTwo > -obstacleWidth) {
      obstaclesTimerIdTwo = setInterval(() => {
        setObstaclesLeftTwo((left) => left - pipeSpeed);
      }, 30);

      return () => clearInterval(obstaclesTimerIdTwo);
    } else {
      setScore((prev) => prev + 1);
      setObstaclesLeftTwo(screenWidth);
      setObstaclesNegHeightTwo(-Math.random() * 120);
    }
  }, [obstaclesLeftTwo]);

  // Collision detection
  useEffect(() => {
    const hitPipeOne =
      (birdBottom < obstaclesNegHeight + obstacleHeight + 30 ||
        birdBottom > obstaclesNegHeight + obstacleHeight + gap - 30) &&
      obstaclesLeft > screenWidth / 2 - 30 &&
      obstaclesLeft < screenWidth / 2 + 30;

    const hitPipeTwo =
      (birdBottom < obstaclesNegHeightTwo + obstacleHeight + 30 ||
        birdBottom > obstaclesNegHeightTwo + obstacleHeight + gap - 30) &&
      obstaclesLeftTwo > screenWidth / 2 - 30 &&
      obstaclesLeftTwo < screenWidth / 2 + 30;

    if (hitPipeOne || hitPipeTwo || birdBottom <= 0) {
      gameOver();
    }
  });

  const jump = () => {
    if (!isGameOver && birdBottom < screenHeight) {
      setBirdBottom((prev) => prev + ${scaledJump});
    }
  };

  const gameOver = () => {
    clearInterval(gameTimerId);
    clearInterval(obstaclesTimerId);
    clearInterval(obstaclesTimerIdTwo);
    setIsGameOver(true);
  };

  const restartGame = () => {
    setBirdBottom(screenHeight / 2);
    setObstaclesLeft(screenWidth);
    setObstaclesLeftTwo(screenWidth + screenWidth / 2 + ${Math.round(pipeWidth / 2)});
    setObstaclesNegHeight(0);
    setObstaclesNegHeightTwo(0);
    setScore(0);
    setIsGameOver(false);
  };

  return (
    <TouchableWithoutFeedback onPress={isGameOver ? restartGame : jump}>
      <View style={styles.container}>
        <Text style={styles.scoreText}>{score}</Text>

        <Bird birdBottom={birdBottom} birdLeft={birdLeft} />

        <Obstacles
          color="#22C55E"
          obstacleWidth={obstacleWidth}
          obstacleHeight={obstacleHeight}
          randomBottom={obstaclesNegHeight}
          gap={gap}
          obstaclesLeft={obstaclesLeft}
        />

        <Obstacles
          color="#16A34A"
          obstacleWidth={obstacleWidth}
          obstacleHeight={obstacleHeight}
          randomBottom={obstaclesNegHeightTwo}
          gap={gap}
          obstaclesLeft={obstaclesLeftTwo}
        />

        {isGameOver && (
          <View style={styles.overlay}>
            <Text style={styles.gameOverTitle}>Game Over</Text>
            <Text style={styles.gameOverSub}>Score: {score} · Tap to Retry</Text>
          </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7DD3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    position: 'absolute',
    top: 64,
    zIndex: 20,
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  overlay: {
    position: 'absolute',
    zIndex: 30,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 28,
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  gameOverTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  gameOverSub: {
    marginTop: 6,
    color: '#CBD5E1',
    fontSize: 15,
  },
});
`;

  const birdJs = `import React from 'react';
import { StyleSheet, View } from 'react-native';

const Bird = ({ birdBottom, birdLeft }) => {
  const birdWidth = 50;
  const birdHeight = 38;

  return (
    <View
      style={[
        styles.bird,
        {
          width: birdWidth,
          height: birdHeight,
          left: birdLeft - birdWidth / 2,
          bottom: birdBottom - birdHeight / 2,
        },
      ]}
    >
      <View style={styles.wing} />
      <View style={styles.eye}>
        <View style={styles.pupil} />
      </View>
      <View style={styles.beak} />
    </View>
  );
};

const styles = StyleSheet.create({
  bird: {
    position: 'absolute',
    backgroundColor: '#FACC15',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#A16207',
  },
  wing: {
    position: 'absolute',
    left: 8,
    top: 13,
    width: 18,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#FEF08A',
  },
  eye: {
    position: 'absolute',
    right: 8,
    top: 6,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#0F172A',
  },
  beak: {
    position: 'absolute',
    right: -7,
    top: 15,
    width: 12,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F97316',
  },
});

export default Bird;
`;

  const obstaclesJs = `import React from 'react';
import { StyleSheet, View } from 'react-native';

const Obstacles = ({
  color,
  obstacleWidth,
  obstacleHeight,
  randomBottom,
  gap,
  obstaclesLeft,
}) => {
  return (
    <>
      {/* Top Pipe */}
      <View
        style={[
          styles.pipe,
          {
            backgroundColor: color,
            width: obstacleWidth,
            height: obstacleHeight + 240,
            left: obstaclesLeft,
            bottom: randomBottom + obstacleHeight + gap,
          },
        ]}
      />

      {/* Bottom Pipe */}
      <View
        style={[
          styles.pipe,
          {
            backgroundColor: color,
            width: obstacleWidth,
            height: obstacleHeight,
            left: obstaclesLeft,
            bottom: randomBottom,
          },
        ]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  pipe: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#14532D',
    borderRadius: 6,
  },
});

export default Obstacles;
`;

  const packageJson = `{
  "name": "flappy-bird-expo",
  "version": "1.0.0",
  "main": "expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~52.0.0",
    "expo-status-bar": "~2.0.0",
    "react": "18.3.1",
    "react-native": "0.76.5"
  },
  "private": true
}
`;

  const appJson = `{
  "expo": {
    "name": "Flappy Bird Expo",
    "slug": "flappy-bird-expo",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "edgeToEdgeEnabled": true
    }
  }
}
`;

  const readmeMd = `# Flappy Bird (React Native + Expo)

Generated from **Flappy Bird Expo Studio**, modeled after \`kubowania/flappy-birds-react-native\`.

## Quick Start

\`\`\`bash
npm install
npx expo start
\`\`\`

Scan the QR code with **Expo Go** on iOS or Android, or press \`w\` to launch in the browser.

## Current Physics Tuning
- Gravity step: \`${scaledGravity}\`
- Jump impulse: \`${scaledJump}\`
- Pipe speed: \`${scaledSpeed}\`
- Pipe width: \`${pipeWidth}px\`
- Gap size: \`${gap}px\`
`;

  return [
    { path: 'App.js', label: 'App.js', language: 'javascript', content: appJs },
    { path: 'components/Bird.js', label: 'Bird.js', language: 'javascript', content: birdJs },
    { path: 'components/Obstacles.js', label: 'Obstacles.js', language: 'javascript', content: obstaclesJs },
    { path: 'package.json', label: 'package.json', language: 'json', content: packageJson },
    { path: 'app.json', label: 'app.json', language: 'json', content: appJson },
    { path: 'README.md', label: 'README.md', language: 'markdown', content: readmeMd },
  ];
}
