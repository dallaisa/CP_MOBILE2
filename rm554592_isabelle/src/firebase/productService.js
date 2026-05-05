import { push, ref, set, get, remove, update } from 'firebase/database';
import { db, hasFirebaseConfig } from './config';

let demoProducts = [
  {
    id: 'demo-1',
    name: 'Gloss Rosa',
    price: 'R$ 29,90',
    barcode: '7891234567890',
  },
];

export async function createProduct(product) {
  if (!hasFirebaseConfig || !db) {
    const id = `demo-${Date.now()}`;
    demoProducts = [{ id, ...product }, ...demoProducts];
    return id;
  }

  const productsRef = ref(db, 'products');
  const newProductRef = push(productsRef);

  await set(newProductRef, product);

  return newProductRef.key;
}

export async function getProducts() {
  if (!hasFirebaseConfig || !db) {
    return demoProducts;
  }

  const productsRef = ref(db, 'products');
  const snapshot = await get(productsRef);

  if (!snapshot.exists()) {
    return [];
  }

  const data = snapshot.val();

  return Object.keys(data).map((key) => ({
    id: key,
    ...data[key],
  }));
}

export async function deleteProduct(productId) {
  if (!hasFirebaseConfig || !db) {
    demoProducts = demoProducts.filter((product) => product.id !== productId);
    return true;
  }

  const productRef = ref(db, `products/${productId}`);
  await remove(productRef);
}

export async function updateProduct(productId, product) {
  if (!hasFirebaseConfig || !db) {
    demoProducts = demoProducts.map((item) =>
      item.id === productId ? { ...item, ...product } : item
    );
    return true;
  }

  const productRef = ref(db, `products/${productId}`);
  await update(productRef, product);
}
