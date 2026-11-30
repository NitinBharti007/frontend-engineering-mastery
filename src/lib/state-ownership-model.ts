export type Cart = { quantity: number; badge: number };
export type CartMode = "duplicate" | "shared";
export const initialCart: Cart = { quantity: 0, badge: 0 };

export function addItem(cart: Cart, mode: CartMode): Cart {
  const quantity = cart.quantity + 1;
  return { quantity, badge: mode === "shared" ? quantity : cart.badge };
}

export function removeItem(cart: Cart, mode: CartMode): Cart {
  const quantity = Math.max(0, cart.quantity - 1);
  return { quantity, badge: mode === "shared" ? quantity : cart.badge };
}

export type Checkout = "idle" | "submitting" | "success" | "error";
export type CheckoutEvent = "submit" | "resolve" | "reject" | "reset";

export function checkoutTransition(state: Checkout, event: CheckoutEvent): Checkout {
  if (event === "reset") return "idle";
  if (event === "submit" && (state === "idle" || state === "error")) return "submitting";
  if (state === "submitting" && event === "resolve") return "success";
  if (state === "submitting" && event === "reject") return "error";
  return state;
}
