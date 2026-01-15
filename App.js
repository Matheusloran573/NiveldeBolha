// App.js
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Dimensions, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const { width, height } = Dimensions.get('window');
const BUBBLE_SIZE = 60;
const MAX_TILT = 0.35; // Sensibilidade (ajuste se quiser mais/menos sensível)

export default function App() {
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    _subscribe();
    return () => _unsubscribe();
  }, []);

  const _subscribe = async () => {
    // Verifica se o sensor está disponível
    const isAvailable = await Accelerometer.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('Erro', 'Acelerômetro não disponível neste dispositivo!');
      return;
    }

    // Solicita permissão (principalmente pro iOS)
    const { status } = await Accelerometer.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'O app precisa de acesso ao acelerômetro para funcionar.');
      return;
    }

    Accelerometer.setUpdateInterval(60); // ~60 atualizações por segundo (suave)
    const sub = Accelerometer.addListener(accelerometerData => {
      setData(accelerometerData);
    });
    setSubscription(sub);
  };

  const _unsubscribe = () => {
    if (subscription) {
      subscription.remove();
      setSubscription(null);
    }
  };

  // Calcula posição da bolha (eixos invertidos pra movimento natural)
  let bubbleX = (data.y / MAX_TILT) * (width / 2 - BUBBLE_SIZE);
  let bubbleY = (data.x / MAX_TILT) * (height / 2 - BUBBLE_SIZE);

  // Limita a bolha pra não sair da área
  bubbleX = Math.max(-(width / 2 - BUBBLE_SIZE), Math.min(width / 2 - BUBBLE_SIZE, bubbleX));
  bubbleY = Math.max(-(height / 2 - BUBBLE_SIZE), Math.min(height / 2 - BUBBLE_SIZE, bubbleY));

  const isLevel = Math.abs(data.x) < 0.03 && Math.abs(data.y) < 0.03;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nível de Bolha Digital</Text>

      <View style={styles.bubbleContainer}>
        {/* Linhas de referência (cruz) */}
        <View style={[styles.crosshair, { width: '100%', height: 2 }]} />
        <View style={[styles.crosshair, { height: '100%', width: 2 }]} />

        <View
          style={[
            styles.bubble,
            {
              transform: [{ translateX: bubbleX }, { translateY: bubbleY }],
              backgroundColor: isLevel ? '#00FF00' : '#FF4444',
            },
          ]}
        />
      </View>

      <Text style={styles.status}>
        {isLevel ? 'Superfície Nivelada! ✓' : 'Ajuste o celular...'}
      </Text>

      <Text style={styles.debug}>
        Inclinação: X {data.x.toFixed(3)} | Y {data.y.toFixed(3)} | Z {data.z.toFixed(3)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#333',
  },
  bubbleContainer: {
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: 20,
    borderWidth: 4,
    borderColor: '#333',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  crosshair: {
    position: 'absolute',
    backgroundColor: '#333',
  },
  bubble: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    borderWidth: 3,
    borderColor: '#000',
    position: 'absolute',
  },
  status: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 30,
    color: '#007AFF',
  },
  debug: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
});