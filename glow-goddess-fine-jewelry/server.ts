import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser with 50MB limit to handle raw base64 image uploads smoothly
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  const PRODUCTS_FILE = path.join(process.cwd(), "custom_products.json");
  const ORDERS_FILE = path.join(process.cwd(), "orders.json");

  // Helper to read products
  const readProducts = (): any[] => {
    try {
      if (fs.existsSync(PRODUCTS_FILE)) {
        const data = fs.readFileSync(PRODUCTS_FILE, "utf-8");
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Failed to read products file:", e);
    }
    return [];
  };

  // Helper to write products
  const writeProducts = (products: any[]) => {
    try {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to write products file:", e);
    }
  };

  // Helper to read orders
  const readOrders = (): any[] => {
    try {
      if (fs.existsSync(ORDERS_FILE)) {
        const data = fs.readFileSync(ORDERS_FILE, "utf-8");
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Failed to read orders file:", e);
    }
    return [];
  };

  // Helper to write orders
  const writeOrders = (orders: any[]) => {
    try {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to write orders file:", e);
    }
  };

  // API Routes
  app.get("/api/orders", (req, res) => {
    const orders = readOrders();
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const newOrder = req.body;
    if (!newOrder || !newOrder.id) {
      return res.status(400).json({ error: "Invalid order data" });
    }
    const orders = readOrders();
    const updated = [newOrder, ...orders.filter((o) => o.id !== newOrder.id)];
    writeOrders(updated);
    res.json(updated);
  });

  app.delete("/api/orders/:id", (req, res) => {
    const { id } = req.params;
    const orders = readOrders();
    const updated = orders.filter((o) => o.id !== id);
    writeOrders(updated);
    res.json(updated);
  });

  app.get("/api/products", (req, res) => {
    const products = readProducts();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const newProduct = req.body;
    if (!newProduct || !newProduct.id) {
      return res.status(400).json({ error: "Invalid product data" });
    }
    const products = readProducts();
    // Prevent duplicates by ID
    const filtered = products.filter((p) => p.id !== newProduct.id);
    const updated = [newProduct, ...filtered];
    writeProducts(updated);
    res.json(updated);
  });

  app.post("/api/products/bulk", (req, res) => {
    const bulkProducts = req.body;
    if (!Array.isArray(bulkProducts)) {
      return res.status(400).json({ error: "Invalid bulk product data" });
    }
    const products = readProducts();
    const productMap = new Map();
    // Add existing ones first
    products.forEach((p) => productMap.set(p.id, p));
    // Add/overwrite bulk ones
    bulkProducts.forEach((p) => {
      if (p && p.id) productMap.set(p.id, p);
    });
    const updated = Array.from(productMap.values());
    writeProducts(updated);
    res.json(updated);
  });

  app.delete("/api/products/:id", (req, res) => {
    const { id } = req.params;
    const products = readProducts();
    const updated = products.filter((p) => p.id !== id);
    writeProducts(updated);
    res.json(updated);
  });

  app.post("/api/products/reset", (req, res) => {
    const { samples } = req.body;
    if (Array.isArray(samples)) {
      writeProducts(samples);
      res.json(samples);
    } else {
      writeProducts([]);
      res.json([]);
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
