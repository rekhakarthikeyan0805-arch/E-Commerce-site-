import mongoose, { Schema, type Model } from 'mongoose';

export interface IProduct {
  _id: mongoose.Types.ObjectId;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image: string;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Essentials',
      maxlength: 60,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 10,
    },
    image: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
  },
  { timestamps: true }
);

export const ProductModel: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', productSchema);
