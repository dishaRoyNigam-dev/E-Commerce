import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] }, // [{ productId, name, price, image, qty, stock }]
  reducers: {
    addToCart: (state, action) => {
      const { product, qty = 1 } = action.payload;
      const existing = state.items.find((i) => i.productId === product._id);
      if (existing) {
        existing.qty = Math.min(existing.qty + qty, product.stock);
      } else {
        state.items.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.images?.[0]?.url,
          qty,
          stock: product.stock,
        });
      }
    },
    updateQty: (state, action) => {
      const { productId, qty } = action.payload;
      const item = state.items.find((i) => i.productId === productId);
      if (item) {
        item.qty = Math.max(1, Math.min(qty, item.stock));
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, updateQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;