import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const roles = ['Admin', 'Sales Manager', 'Sales Representative', 'Marketing Manager'];
const userSchema = new Schema({ name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true }, password: { type: String, required: true, minlength: 8, select: false }, role: { type: String, enum: roles, default: 'Sales Representative' }, avatar: String }, { timestamps: true });
const customerSchema = new Schema({ name: { type: String, required: true, trim: true }, company: String, email: { type: String, lowercase: true, trim: true }, phone: String, status: { type: String, enum: ['Active', 'At risk', 'Inactive'], default: 'Active' }, value: { type: Number, min: 0, default: 0 }, owner: { type: Schema.Types.ObjectId, ref: 'User' }, notes: String }, { timestamps: true });
const leadSchema = new Schema({ name: { type: String, required: true, trim: true }, company: String, email: String, source: { type: String, default: 'Website' }, status: { type: String, enum: ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'], default: 'New' }, value: { type: Number, min: 0, default: 0 }, owner: { type: Schema.Types.ObjectId, ref: 'User' }, customer: { type: Schema.Types.ObjectId, ref: 'Customer' }, expectedClose: Date, notes: String }, { timestamps: true });
const productSchema = new Schema({ name: { type: String, required: true, trim: true }, sku: { type: String, unique: true, sparse: true, trim: true }, category: String, price: { type: Number, required: true, min: 0 }, inventory: { type: Number, min: 0, default: 0 }, description: String }, { timestamps: true });
const saleSchema = new Schema({ customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true }, items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, quantity: { type: Number, min: 1, required: true }, unitPrice: { type: Number, min: 0, required: true } }], total: { type: Number, min: 0, required: true }, status: { type: String, enum: ['Pending', 'Paid', 'Overdue', 'Refunded'], default: 'Pending' }, paymentMethod: String, owner: { type: Schema.Types.ObjectId, ref: 'User' }, soldAt: { type: Date, default: Date.now } }, { timestamps: true });
const taskSchema = new Schema({ title: { type: String, required: true, trim: true }, description: String, dueDate: Date, priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }, status: { type: String, enum: ['Open', 'In progress', 'Completed'], default: 'Open' }, assignee: { type: Schema.Types.ObjectId, ref: 'User' }, relatedTo: { type: Schema.Types.ObjectId, refPath: 'relatedModel' }, relatedModel: { type: String, enum: ['Customer', 'Lead'] } }, { timestamps: true });
const activitySchema = new Schema({ type: { type: String, required: true }, description: { type: String, required: true }, actor: { type: Schema.Types.ObjectId, ref: 'User' }, entityType: String, entityId: Schema.Types.ObjectId }, { timestamps: true });
export const User = model('User', userSchema);
export const Customer = model('Customer', customerSchema);
export const Lead = model('Lead', leadSchema);
export const Product = model('Product', productSchema);
export const Sale = model('Sale', saleSchema);
export const Task = model('Task', taskSchema);
export const Activity = model('Activity', activitySchema);
export { roles };
