import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { MONGODB_URI } from './config.ts';
import { UserModel } from './models/User.ts';
import { ProductModel } from './models/Product.ts';
import { OrderModel, type IDeliveryAddress, type OrderStatus } from './models/Order.ts';

export interface PublicUser {
  id: string;
  _id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface ProductRecord {
  id: string;
  _id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  _id: string;
  userId: string;
  orderId: string;
  items: OrderItemRecord[];
  totalAmount: number;
  deliveryAddress: IDeliveryAddress;
  status: OrderStatus;
  orderDate: string;
}

interface LocalStoreData {
  users: StoredUser[];
  products: ProductRecord[];
  orders: OrderRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'shopease-store.json');

const SEED_PRODUCTS: Array<Omit<ProductRecord, 'id' | '_id' | 'createdAt' | 'updatedAt'>> = [
  {
    name: 'Studio Over-Ear Headphones',
    price: 249.0,
    description:
      'Closed-back wireless reference headphones engineered with 45mm neodymium drivers, brushed stainless steel headband, memory foam ear cushions, and 38-hour battery life with USB-C fast charging.',
    category: 'Audio',
    stock: 14,
    image: '/src/assets/images/prod_studio_headphones_1797749625176.jpg',
  },
  {
    name: 'Anodized 75% Mechanical Keyboard',
    price: 189.0,
    description:
      'Precision CNC-milled silver aluminum frame with gasket-mounted tactile switches, double-shot matte PBT keycaps in slate and charcoal, hot-swappable PCB, and tri-mode Bluetooth or wired USB-C connectivity.',
    category: 'Workspace',
    stock: 9,
    image: '/src/assets/images/prod_mechanical_keyboard_1797749626686.jpg',
  },
  {
    name: 'Precision Gooseneck Kettle',
    price: 159.0,
    description:
      'Matte midnight-slate stainless steel electric kettle with solid walnut handle, degree-by-degree PID temperature control, integrated brew stopwatch, and 0.9-liter pour-over balanced spout.',
    category: 'Kitchen',
    stock: 18,
    image: '/src/assets/images/prod_ceramic_kettle_1797749625126.jpg',
  },
  {
    name: 'Cantilever Architectural Desk Lamp',
    price: 139.0,
    description:
      'Articulated brushed aluminum and matte black aluminum arm with flicker-free high-CRI (97+) LED bar, stepless warm-to-neutral dimming dial, and weighted steel base for glare-free desk illumination.',
    category: 'Lighting',
    stock: 12,
    image: '/src/assets/images/prod_desk_lamp_1797749625834.jpg',
  },
  {
    name: 'Structured Commuter Backpack',
    price: 175.0,
    description:
      'Weather-resistant matte charcoal woven canvas pack finished with full-grain leather base trim, suspended 16-inch laptop sleeve, magnetic bottle pocket, and breathable sculpted shoulder straps.',
    category: 'Carry',
    stock: 11,
    image: '/src/assets/images/prod_commuter_backpack_1797749627964.jpg',
  },
  {
    name: 'Machined Aluminum Laptop Riser',
    price: 84.0,
    description:
      'Minimalist unibody bead-blasted aluminum stand that elevates laptops by 14 cm to eye level for ergonomic posture, featuring silicone contact pads and open passive airflow geometry.',
    category: 'Workspace',
    stock: 22,
    image: '',
  },
];

let usingMongo = false;
let initialized = false;
let localData: LocalStoreData = { users: [], products: [], orders: [] };

function newHexId(): string {
  return crypto.randomBytes(12).toString('hex');
}

function loadLocalStore(): LocalStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const now = new Date().toISOString();
    const initial: LocalStoreData = {
      users: [],
      products: SEED_PRODUCTS.map((p) => {
        const id = newHexId();
        return { ...p, id, _id: id, createdAt: now, updatedAt: now };
      }),
      orders: [],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    products: Array.isArray(parsed.products) ? parsed.products : [],
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
  };
}

function saveLocalStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(localData, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export async function connectDatabase(): Promise<'mongodb' | 'local'> {
  if (initialized) {
    return usingMongo ? 'mongodb' : 'local';
  }
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
      usingMongo = true;
      initialized = true;
      const count = await ProductModel.countDocuments();
      if (count === 0) {
        await ProductModel.insertMany(SEED_PRODUCTS);
      }
      console.log('Connected to MongoDB via Mongoose.');
      return 'mongodb';
    } catch (err) {
      console.warn(
        'MongoDB connection failed; falling back to local persistent JSON store.',
        err instanceof Error ? err.message : err
      );
    }
  }
  localData = loadLocalStore();
  usingMongo = false;
  initialized = true;
  console.log('Using local persistent JSON store (set MONGODB_URI in .env for MongoDB).');
  return 'local';
}

export function isMongoConnected(): boolean {
  return usingMongo;
}

function toProductRecord(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image: string;
  createdAt: Date;
  updatedAt: Date;
}): ProductRecord {
  const id = doc._id.toString();
  return {
    id,
    _id: id,
    name: doc.name,
    price: doc.price,
    description: doc.description,
    category: doc.category,
    stock: doc.stock,
    image: doc.image || '',
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toOrderRecord(doc: {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  orderId: string;
  items: Array<{
    productId: mongoose.Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  totalAmount: number;
  deliveryAddress: IDeliveryAddress;
  status: OrderStatus;
  orderDate: Date;
}): OrderRecord {
  const id = doc._id.toString();
  return {
    id,
    _id: id,
    userId: doc.userId.toString(),
    orderId: doc.orderId,
    items: doc.items.map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image || '',
    })),
    totalAmount: doc.totalAmount,
    deliveryAddress: {
      fullName: doc.deliveryAddress.fullName,
      email: doc.deliveryAddress.email,
      phone: doc.deliveryAddress.phone,
      address: doc.deliveryAddress.address,
      city: doc.deliveryAddress.city,
      state: doc.deliveryAddress.state,
      pincode: doc.deliveryAddress.pincode,
    },
    status: doc.status,
    orderDate: doc.orderDate.toISOString(),
  };
}

// ---------- USERS ----------
export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.toLowerCase().trim();
  if (usingMongo) {
    const doc = await UserModel.findOne({ email: normalized }).exec();
    if (!doc) return null;
    const id = doc._id.toString();
    return {
      id,
      _id: id,
      fullName: doc.fullName,
      email: doc.email,
      passwordHash: doc.passwordHash,
      createdAt: doc.createdAt.toISOString(),
    };
  }
  return localData.users.find((u) => u.email === normalized) || null;
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  if (usingMongo) {
    const doc = await UserModel.findById(id).select('-passwordHash').exec();
    if (!doc) return null;
    const strId = doc._id.toString();
    return {
      id: strId,
      _id: strId,
      fullName: doc.fullName,
      email: doc.email,
      createdAt: doc.createdAt.toISOString(),
    };
  }
  const found = localData.users.find((u) => u.id === id);
  if (!found) return null;
  const { passwordHash: _omit, ...pub } = found;
  return pub;
}

export async function createUser(input: {
  fullName: string;
  email: string;
  passwordHash: string;
}): Promise<PublicUser> {
  const normalizedEmail = input.email.toLowerCase().trim();
  if (usingMongo) {
    const doc = await UserModel.create({
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
    });
    const id = doc._id.toString();
    return {
      id,
      _id: id,
      fullName: doc.fullName,
      email: doc.email,
      createdAt: doc.createdAt.toISOString(),
    };
  }
  const id = newHexId();
  const now = new Date().toISOString();
  const user: StoredUser = {
    id,
    _id: id,
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    createdAt: now,
  };
  localData.users.push(user);
  saveLocalStore();
  const { passwordHash: _omit, ...pub } = user;
  return pub;
}

// ---------- PRODUCTS ----------
export async function listProducts(filters?: {
  search?: string;
  category?: string;
}): Promise<ProductRecord[]> {
  const search = filters?.search?.trim().toLowerCase() || '';
  const category = filters?.category?.trim() || '';

  if (usingMongo) {
    const query: Record<string, unknown> = {};
    if (category && category !== 'All') {
      query.category = category;
    }
    const docs = await ProductModel.find(query).sort({ createdAt: -1 }).exec();
    const mapped = docs.map(toProductRecord);
    if (!search) return mapped;
    return mapped.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );
  }

  return [...localData.products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((p) => (category && category !== 'All' ? p.category === category : true))
    .filter((p) =>
      search
        ? p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
        : true
    );
}

export async function findProductById(id: string): Promise<ProductRecord | null> {
  if (usingMongo) {
    const doc = await ProductModel.findById(id).exec();
    return doc ? toProductRecord(doc) : null;
  }
  return localData.products.find((p) => p.id === id) || null;
}

export async function createProduct(input: {
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image: string;
}): Promise<ProductRecord> {
  if (usingMongo) {
    const doc = await ProductModel.create({
      name: input.name,
      price: input.price,
      description: input.description,
      category: input.category,
      stock: input.stock,
      image: input.image,
    });
    return toProductRecord(doc);
  }
  const id = newHexId();
  const now = new Date().toISOString();
  const product: ProductRecord = {
    id,
    _id: id,
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  localData.products.unshift(product);
  saveLocalStore();
  return product;
}

export async function updateProduct(
  id: string,
  updates: Partial<{
    name: string;
    price: number;
    description: string;
    category: string;
    stock: number;
    image: string;
  }>
): Promise<ProductRecord | null> {
  if (usingMongo) {
    const doc = await ProductModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).exec();
    return doc ? toProductRecord(doc) : null;
  }
  const idx = localData.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: ProductRecord = {
    ...localData.products[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localData.products[idx] = updated;
  saveLocalStore();
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (usingMongo) {
    const deleted = await ProductModel.findByIdAndDelete(id).exec();
    return Boolean(deleted);
  }
  const idx = localData.products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  localData.products.splice(idx, 1);
  saveLocalStore();
  return true;
}

// ---------- ORDERS (with atomic stock reservation & rollback) ----------
function generateOrderId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SE-${datePart}-${rand}`;
}

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function createOrderWithStockCheck(input: {
  userId: string;
  requestedItems: Array<{ productId: string; quantity: number }>;
  deliveryAddress: IDeliveryAddress;
}): Promise<OrderRecord> {
  // Aggregate duplicate productIds so callers cannot split quantities past stock
  const quantityMap = new Map<string, number>();
  for (const item of input.requestedItems) {
    quantityMap.set(
      item.productId,
      (quantityMap.get(item.productId) || 0) + item.quantity
    );
  }
  const normalizedItems = Array.from(quantityMap.entries()).map(
    ([productId, quantity]) => ({ productId, quantity })
  );

  if (usingMongo) {
    const decremented: Array<{ productId: string; quantity: number }> = [];
    const orderItems: Array<{
      productId: mongoose.Types.ObjectId;
      name: string;
      price: number;
      quantity: number;
      image: string;
    }> = [];
    let totalAmount = 0;

    try {
      for (const reqItem of normalizedItems) {
        const updatedProduct = await ProductModel.findOneAndUpdate(
          {
            _id: new mongoose.Types.ObjectId(reqItem.productId),
            stock: { $gte: reqItem.quantity },
          },
          { $inc: { stock: -reqItem.quantity } },
          { new: true }
        ).exec();

        if (!updatedProduct) {
          const exists = await ProductModel.findById(reqItem.productId).exec();
          if (!exists) {
            throw new OrderError('One or more products no longer exist.', 404);
          }
          throw new OrderError(
            `Insufficient stock for "${exists.name}". Available: ${exists.stock}.`,
            409
          );
        }

        decremented.push(reqItem);
        const authoritativePrice = Number(updatedProduct.price);
        totalAmount += authoritativePrice * reqItem.quantity;
        orderItems.push({
          productId: updatedProduct._id,
          name: updatedProduct.name,
          price: authoritativePrice,
          quantity: reqItem.quantity,
          image: updatedProduct.image || '',
        });
      }

      const finalTotal = Math.round(totalAmount * 100) / 100;
      const created = await OrderModel.create({
        userId: new mongoose.Types.ObjectId(input.userId),
        orderId: generateOrderId(),
        items: orderItems,
        totalAmount: finalTotal,
        deliveryAddress: input.deliveryAddress,
        status: 'Pending',
        orderDate: new Date(),
      });
      return toOrderRecord(created);
    } catch (err) {
      // Roll back stock deductions if order creation failed
      for (const d of decremented) {
        await ProductModel.updateOne(
          { _id: new mongoose.Types.ObjectId(d.productId) },
          { $inc: { stock: d.quantity } }
        ).exec();
      }
      throw err;
    }
  }

  // Local store synchronous validation + deduction + order save (single-threaded Node event loop)
  const orderItems: OrderItemRecord[] = [];
  let totalAmount = 0;

  for (const reqItem of normalizedItems) {
    const prod = localData.products.find((p) => p.id === reqItem.productId);
    if (!prod) {
      throw new OrderError('One or more products no longer exist.', 404);
    }
    if (prod.stock < reqItem.quantity) {
      throw new OrderError(
        `Insufficient stock for "${prod.name}". Available: ${prod.stock}.`,
        409
      );
    }
    totalAmount += Number(prod.price) * reqItem.quantity;
    orderItems.push({
      productId: prod.id,
      name: prod.name,
      price: Number(prod.price),
      quantity: reqItem.quantity,
      image: prod.image || '',
    });
  }

  const now = new Date().toISOString();
  for (const reqItem of normalizedItems) {
    const prod = localData.products.find((p) => p.id === reqItem.productId);
    if (prod) {
      prod.stock -= reqItem.quantity;
      prod.updatedAt = now;
    }
  }

  const id = newHexId();
  const order: OrderRecord = {
    id,
    _id: id,
    userId: input.userId,
    orderId: generateOrderId(),
    items: orderItems,
    totalAmount: Math.round(totalAmount * 100) / 100,
    deliveryAddress: input.deliveryAddress,
    status: 'Pending',
    orderDate: now,
  };
  localData.orders.unshift(order);
  saveLocalStore();
  return order;
}

export async function listOrdersByUser(userId: string): Promise<OrderRecord[]> {
  if (usingMongo) {
    const docs = await OrderModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ orderDate: -1 })
      .exec();
    return docs.map(toOrderRecord);
  }
  return [...localData.orders]
    .filter((o) => o.userId === userId)
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
}

export async function findOrderByIdOrCode(idOrCode: string): Promise<OrderRecord | null> {
  if (usingMongo) {
    if (/^[a-fA-F0-9]{24}$/.test(idOrCode)) {
      const doc = await OrderModel.findById(idOrCode).exec();
      if (doc) return toOrderRecord(doc);
    }
    const byCode = await OrderModel.findOne({ orderId: idOrCode }).exec();
    return byCode ? toOrderRecord(byCode) : null;
  }
  return (
    localData.orders.find((o) => o.id === idOrCode || o.orderId === idOrCode) || null
  );
}
