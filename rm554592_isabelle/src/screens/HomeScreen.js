import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  FlatList,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} from "../firebase/productService";

const COLORS = {
  background: "#fff0f7",
  card: "#ffffff",
  primary: "#ff4fa3",
  primaryDark: "#d63384",
  softPink: "#ffe3f1",
  border: "#ffc1dc",
  text: "#4a2440",
  muted: "#8a5a75",
  danger: "#c9184a",
};

function PinkButton({ title, onPress, variant = "primary" }) {
  const isSecondary = variant === "secondary";
  const isDanger = variant === "danger";

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.button,
        isSecondary && styles.secondaryButton,
        isDanger && styles.dangerButton,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          isSecondary && styles.secondaryButtonText,
          isDanger && styles.dangerButtonText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function formatPriceBR(value) {
  const numericValue = String(value).replace(/\D/g, "");

  if (!numericValue) {
    return "";
  }

  const amount = Number(numericValue) / 100;

  return amount.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function HomeScreen({ navigation, route }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [barcode, setBarcode] = useState("");
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);

  async function loadProducts() {
    try {
      const productList = await getProducts();
      setProducts(productList);
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível carregar os produtos.");
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (route.params?.scannedBarcode) {
      setBarcode(String(route.params.scannedBarcode));
      navigation.setParams({ scannedBarcode: undefined });
    }
  }, [route.params?.scannedBarcode]);

  function clearForm() {
    setName("");
    setPrice("");
    setBarcode("");
    setEditingProductId(null);
  }

  function handlePriceChange(value) {
    setPrice(formatPriceBR(value));
  }

  async function handleSaveProduct() {
    if (!name.trim() || !price.trim()) {
      Alert.alert("Atenção", "Preencha nome e preço do produto.");
      return;
    }

    const productData = {
      name: name.trim(),
      price: price.trim(),
      barcode: barcode ? String(barcode).trim() : "",
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productData);
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      } else {
        await createProduct(productData);
        Alert.alert("Sucesso", "Produto cadastrado com sucesso!");
      }

      clearForm();
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar o produto.");
    }
  }

  function handleEditProduct(product) {
    setName(product.name || "");
    setPrice(formatPriceBR(product.price || ""));
    setBarcode(product.barcode || "");
    setEditingProductId(product.id);
  }

  function handleCancelEdit() {
    clearForm();
  }

  async function confirmDeleteProduct(productId) {
    try {
      await deleteProduct(productId);

      if (editingProductId === productId) {
        clearForm();
      }

      Alert.alert("Sucesso", "Produto excluído com sucesso!");
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível excluir o produto.");
    }
  }

  function handleDeleteProduct(productId) {
    Alert.alert(
      "Excluir produto",
      "Tem certeza que deseja excluir este produto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => confirmDeleteProduct(productId),
        },
      ]
    );
  }

  function handleOpenScanner() {
    navigation.navigate("BarcodeScanner");
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <Text style={styles.kicker}>Meu catálogo</Text>
          <Text style={styles.title}>Produtos cadastrados com carinho</Text>
          <Text style={styles.subtitle}>
            Cadastre, edite e leia códigos de barras em uma versão mais delicada,
            responsiva e prática.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            {editingProductId ? "Editar produto" : "Novo produto"}
          </Text>

          <TextInput
            placeholder="Nome do produto"
            placeholderTextColor={COLORS.muted}
            value={name}
            onChangeText={setName}
            returnKeyType="next"
            style={styles.input}
          />

          <TextInput
            placeholder="Preço"
            placeholderTextColor={COLORS.muted}
            value={price}
            onChangeText={handlePriceChange}
            keyboardType="numeric"
            returnKeyType="next"
            style={styles.input}
          />

          <TextInput
            placeholder="Código de barras"
            placeholderTextColor={COLORS.muted}
            value={barcode}
            onChangeText={setBarcode}
            keyboardType="numeric"
            style={styles.input}
          />

          <PinkButton
            title="Ler código de barras"
            onPress={handleOpenScanner}
            variant="secondary"
          />

          <View style={styles.buttonSpacing}>
            <PinkButton
              title={editingProductId ? "Atualizar produto" : "Cadastrar produto"}
              onPress={handleSaveProduct}
            />
          </View>

          {editingProductId && (
            <View style={styles.buttonSpacing}>
              <PinkButton
                title="Cancelar edição"
                onPress={handleCancelEdit}
                variant="secondary"
              />
            </View>
          )}
        </View>

        <Text style={styles.listTitle}>Lista de produtos</Text>

        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhum produto cadastrado ainda.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.productCard}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productInfo}>Preço: {formatPriceBR(item.price)}</Text>
              <Text style={styles.productInfo}>
                Código de barras: {item.barcode || "Não informado"}
              </Text>

              <View style={styles.productActions}>
                <View style={styles.actionButton}>
                  <PinkButton title="Editar" onPress={() => handleEditProduct(item)} />
                </View>

                <View style={styles.actionButton}>
                  <PinkButton
                    title="Excluir"
                    onPress={() => handleDeleteProduct(item.id)}
                    variant="danger"
                  />
                </View>
              </View>
            </View>
          )}
        />

        <View style={styles.logoutArea}>
          <PinkButton
            title="Sair"
            onPress={() => navigation.navigate("Login")}
            variant="secondary"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 36,
    paddingBottom: 40,
  },
  headerCard: {
    backgroundColor: COLORS.softPink,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kicker: {
    color: COLORS.primaryDark,
    fontWeight: "700",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.muted,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fffafd",
    color: COLORS.text,
    marginBottom: 12,
    padding: 14,
    borderRadius: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 18,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: COLORS.softPink,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dangerButton: {
    backgroundColor: "#ffe0eb",
    borderWidth: 1,
    borderColor: "#ff8fab",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
  },
  secondaryButtonText: {
    color: COLORS.primaryDark,
  },
  dangerButtonText: {
    color: COLORS.danger,
  },
  buttonSpacing: {
    marginTop: 10,
  },
  listTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 12,
  },
  emptyText: {
    color: COLORS.muted,
    textAlign: "center",
    padding: 18,
  },
  productCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
  },
  productInfo: {
    color: COLORS.muted,
    marginBottom: 4,
  },
  productActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
  },
  logoutArea: {
    marginTop: 10,
  },
});
