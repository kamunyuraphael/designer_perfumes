import { Schema, model, type HydratedDocument, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'owner' | 'admin' | 'customer';

export interface IUser {
  name: string;
  email: string;
  password: string;
  // owner: the single founder account, manages other admins. admin: manages the catalog.
  // customer: a visitor who signed up to chat on WhatsApp.
  role: UserRole;
  // Optional, mainly for customers
  phone?: string;
  // Tokens issued before this moment are rejected (set on every password change)
  passwordChangedAt?: Date;
  // Set only on the founder. A unique sparse index makes first-run setup atomic.
  founder?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

type UserModel = Model<IUser, object, IUserMethods>;

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },
    // Hidden by default. Login must use .select('+password')
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['owner', 'admin', 'customer'], default: 'customer' },
    phone: { type: String, trim: true, match: [/^\+?\d[\d\s-]{6,14}$/, 'Enter a valid phone number'] },
    passwordChangedAt: { type: Date },
    founder: { type: Boolean, unique: true, sparse: true, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        const user = ret as Partial<IUser>;
        delete user.password;
        delete user.passwordChangedAt;
        delete user.founder;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = new Date();
});

userSchema.method('comparePassword', function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
});

export const User = model<IUser, UserModel>('User', userSchema);
