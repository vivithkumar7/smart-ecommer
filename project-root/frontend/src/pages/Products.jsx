import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addToCart, listProducts } from "../api/client";
import { useAuth } from "../context/AuthContext";

const FALLBACK_PRODUCTS = [
  {
    id: "fallback-1",
    name: "Cozy Knit Sweater",
    description: "A warm winter staple crafted with soft fibers for everyday comfort.",
    price: 49.99,
    stock: 12,
    images: ["/images/product-1.svg"],
  },
  {
    id: "fallback-2",
    name: "Classic Leather Bag",
    description: "Handcrafted leather carry-all with premium stitching and timeless style.",
    price: 89.99,
    stock: 8,
    images: ["/images/product-2.svg"],
  },
  {
    id: "fallback-3",
    name: "Wireless Earbuds",
    description: "Noise-isolating earbuds with crystal-clear sound and long battery life.",
    price: 69.99,
    stock: 20,
    images: ["/images/product-3.svg"],
  },
  {
    id: "fallback-4",
    name: "Modern Desk Lamp",
    description: "Adjustable LED lamp with warm light and sleek minimalist design.",
    price: 39.99,
    stock: 15,
    images: ["/images/product-4.svg"],
  },
  {
    id: "fallback-5",
    name: "Running Shoes",
    description: "Lightweight trainers built for miles of comfort and responsive support.",
    price: 79.99,
    stock: 10,
    images: ["/images/product-5.svg"],
  },
  {
    id: "fallback-6",
    name: "Travel Backpack",
    description: "Durable travel pack with padded straps, laptop sleeve, and water-resistant fabric.",
    price: 59.99,
    stock: 7,
    images: ["/images/product-6.svg"],
  },
  {
    id: "fallback-7",
    name: "Gourmet Coffee Set",
    description: "A premium coffee collection featuring rich roasts from around the globe.",
    price: 29.99,
    stock: 18,
    images: ["/images/product-7.svg"],
  },
  {
    id: "fallback-8",
    name: "Fitness Tracker",
    description: "Tracks steps, heart rate, and sleep for smarter daily wellness.",
    price: 99.99,
    stock: 14,
    images: ["/images/product-8.svg"],
  },
  {
    id: "fallback-9",
    name: "Ceramic Mug Set",
    description: "A tasteful set of mugs designed for everyday coffee, tea, and hot cocoa.",
    price: 24.99,
    stock: 22,
    images: ["/images/product-9.svg"],
  },
  {
    id: "fallback-10",
    name: "Bluetooth Speaker",
    description: "Portable speaker with big sound, durable finish, and easy pairing.",
    price: 54.99,
    stock: 11,
    images: ["/images/product-10.svg"],
  },
];

function isUuid(id) {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [adding, setAdding] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProducts() {
      try {
        const { data } = await listProducts();
        setProducts(data.length ? data : FALLBACK_PRODUCTS);
      } catch (error) {
        console.error(error);
        setProductsError("Unable to load products. Please refresh the page.");
        setProducts(FALLBACK_PRODUCTS);
      } finally {
        setLoadingProducts(false);
      }
    }

    loadProducts();
  }, []);

  const handleAddToCart = async (productId) => {
    if (!productId) {
      window.alert("Unable to add this item to the cart. Product information is missing.");
      return;
    }

    if (!user) {
      navigate("/login");
      return;
    }

    setAdding(productId);
    try {
      await addToCart(productId);
      window.alert("Added to cart!");
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
        window.alert("Please log in to add items to your cart.");
        navigate("/login");
      } else {
        const detail = error.response?.data?.detail;
        window.alert(detail ? `Could not add item to cart: ${detail}` : "Could not add item to cart. Please try again.");
      }
    } finally {
      setAdding(null);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div>
          <h1>Featured Products</h1>
          <p>Popular items ready to ship. Browse the latest additions to your cart.</p>
        </div>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <img
              src={product.images?.[0] || "https://via.placeholder.com/600x400?text=No+Image"}
              alt={product.name || "Product image"}
            />
            <div className="product-body">
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <div className="product-footer">
                <span className="product-price">{product.price}</span>
                <button
                  className="primary-btn"
                  type="button"
                  disabled={adding === product.id || product.stock <= 0 || !isUuid(product.id)}
                  onClick={() => {
                    if (!isUuid(product.id)) {
                      window.alert('Demo products cannot be added to the cart.');
                      return;
                    }
                    handleAddToCart(product.id);
                  }}
                >
                  {product.stock <= 0 ? "Out of stock" : adding === product.id ? "Adding..." : "Add to cart"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
