import { useEffect, useState } from "react";
import { getCart } from "../api/client";

export default function AddCart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCart() {
      try {
        const { data } = await getCart();
        setCart(data);
      } catch (error) {
        setCart([]);
      } finally {
        setLoading(false);
      }
    }

    loadCart();
  }, []);

  if (loading) return <p className="loading-text">Loading cart...</p>;

  return (
    <div className="dashboard-page cart-page">
      <div className="dashboard-hero">
        <div>
          <h1>Your Cart</h1>
          <p>Review the items you've added and continue to checkout when ready.</p>
        </div>
      </div>

      {cart?.length ? (
        <div className="card cart-card">
          <div className="cart-table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.id || `${item.product_id}-${item.quantity}`}>
                    <td>{item.product?.name || item.product_id}</td>
                    <td>{item.quantity}</td>
                    <td>{item.product?.price || item.total || "$0.00"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card empty-cart-card">
          <h2>Your cart is empty</h2>
          <p>Browse products to add items to your cart.</p>
        </div>
      )}
    </div>
  );
}
