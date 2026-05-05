import { useState } from "react";
import { View, Text, Alert, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

const COLORS = {
  background: "#fff0f7",
  card: "#ffffff",
  primary: "#ff4fa3",
  primaryDark: "#d63384",
  softPink: "#ffe3f1",
  border: "#ffc1dc",
  text: "#4a2440",
  muted: "#8a5a75",
};

function PinkButton({ title, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function BarcodeScannerScreen({ navigation }) {
  if (Platform.OS === "web") {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.title}>Leitor indisponível no navegador</Text>
        <Text style={styles.message}>No Web, digite o código manualmente ou teste pelo Expo Go no celular.</Text>
        <PinkButton title="Voltar" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  function handleBarcodeScanned({ data }) {
    if (scanned) return;

    setScanned(true);

    Alert.alert("Código lido", data, [
      {
        text: "Usar código",
        onPress: () => {
          navigation.navigate({
            name: "Home",
            params: { scannedBarcode: data },
            merge: true,
          });
        },
      },
    ]);
  }

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.title}>Permissão da câmera</Text>
        <Text style={styles.message}>
          Precisamos da permissão da câmera para ler o código de barras.
        </Text>

        <PinkButton title="Permitir acesso à câmera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.cameraWrapper}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.title}>Leitor de Código de Barras</Text>
        <Text style={styles.message}>Aponte a câmera para o código do produto.</Text>

        {scanned && (
          <PinkButton
            title="Ler novamente"
            onPress={() => {
              setScanned(false);
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  cameraWrapper: {
    flex: 1,
    margin: 18,
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: COLORS.border,
  },
  camera: {
    flex: 1,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    padding: 20,
    margin: 18,
    marginTop: 0,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    color: COLORS.muted,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "800",
  },
});
