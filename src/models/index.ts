import { Schema, model, models, type Document, type Model } from 'mongoose';

// Exact schema mirror of probe27/src/models/index.ts so both apps read/write the same collections

export interface IUser extends Document {
  email: string;
  name: string;
  provider: 'credentials' | 'google';
  picture?: string;
  avatarIndex?: number | null;
  profileDone: boolean;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  city: string;
  state: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    provider: { type: String, enum: ['credentials', 'google'], default: 'credentials' },
    picture: { type: String, default: '' },
    avatarIndex: { type: Number, default: null },
    profileDone: { type: Boolean, default: false },
    college: { type: String, default: '', trim: true },
    roll: { type: String, default: '', trim: true },
    dept: { type: String, default: '', trim: true },
    year: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
  },
  { timestamps: true, collection: 'users' }
);

export const User: Model<IUser> = models.User || model<IUser>('User', UserSchema);

export interface ICampusAmbassador extends Document {
  applicationId: string;
  userEmail: string;
  name: string;
  phone: string;
  contact2: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  promotionIdea: string;
  status: 'Confirmed' | 'In Review' | 'Selected' | 'Rejected';
  emailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CampusAmbassadorSchema = new Schema<ICampusAmbassador>(
  {
    applicationId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    contact2: { type: String, default: '', trim: true },
    college: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    dept: { type: String, required: true, trim: true },
    year: { type: String, required: true, trim: true },
    promotionIdea: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Confirmed', 'In Review', 'Selected', 'Rejected'], default: 'Confirmed' },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'campusambassadors' }
);

export const CampusAmbassador: Model<ICampusAmbassador> =
  models.CampusAmbassador || model<ICampusAmbassador>('CampusAmbassador', CampusAmbassadorSchema);

export interface IRegistration extends Document {
  regId: string;
  userEmail: string;
  name: string;
  college: string;
  roll: string;
  year: string;
  dept: string;
  phone: string;
  events: string[];
  workshops: string[];
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  paid: boolean;
  cardSent: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    regId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    college: { type: String, required: true },
    roll: { type: String, required: true },
    year: { type: String, required: true },
    dept: { type: String, required: true },
    phone: { type: String, required: true },
    events: { type: [String], default: [] },
    workshops: { type: [String], default: [] },
    amount: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected'], default: 'Pending' },
    paid: { type: Boolean, default: false },
    cardSent: { type: Boolean, default: false },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true, collection: 'registrations' }
);

export const Registration: Model<IRegistration> =
  models.Registration || model<IRegistration>('Registration', RegistrationSchema);

export interface IStayRequest extends Document {
  stayId: string;
  userEmail: string;
  name: string;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  gender: 'Male' | 'Female';
  probeRegId: string;
  arrival: string;
  days: number;
  hostel: string;
  emergencyName: string;
  emergencyPhone: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Rejected' | 'Cancelled';
  paid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StayRequestSchema = new Schema<IStayRequest>(
  {
    stayId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    college: { type: String, required: true },
    roll: { type: String, required: true },
    dept: { type: String, required: true },
    year: { type: String, required: true },
    phone: { type: String, required: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    probeRegId: { type: String, required: true },
    arrival: { type: String, required: true },
    days: { type: Number, required: true },
    hostel: { type: String, default: 'To be allotted' },
    emergencyName: { type: String, required: true },
    emergencyPhone: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected', 'Cancelled'], default: 'Pending' },
    paid: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'stayrequests' }
);

export const StayRequest: Model<IStayRequest> =
  models.StayRequest || model<IStayRequest>('StayRequest', StayRequestSchema);

export interface IOrder extends Document {
  orderId: string;
  userEmail: string;
  name: string;
  phone: string;
  itemsSummary: string;
  total: number;
  status: 'Pending' | 'Paid' | 'Rejected';
  paid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, lowercase: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    itemsSummary: { type: String, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Rejected'], default: 'Pending' },
    paid: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'orders' }
);

export const Order: Model<IOrder> = models.Order || model<IOrder>('Order', OrderSchema);

export interface IKonfhubTicket extends Document {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  buyerEmail?: string;
  buyerName?: string;
  ticketName: string;
  ticketKind: 'workshop' | 'combo' | 'event' | 'addon' | 'other';
  items: string[];
  ticketPrice: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  teamName?: string;
  ticketUrl?: string;
  invoiceUrl?: string;
  checkedIn: boolean;
  lastCheckInTime?: string;
  status: 'Active' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const KonfhubTicketSchema = new Schema<IKonfhubTicket>(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    attendeeName: { type: String, default: '', trim: true },
    buyerEmail: { type: String, default: '', lowercase: true, trim: true },
    buyerName: { type: String, default: '', trim: true },
    ticketName: { type: String, required: true, trim: true },
    ticketKind: { type: String, enum: ['workshop', 'combo', 'event', 'addon', 'other'], default: 'other' },
    items: { type: [String], default: [] },
    ticketPrice: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR', trim: true },
    paymentId: { type: String, default: '', trim: true },
    teamName: { type: String, default: '', trim: true },
    ticketUrl: { type: String, default: '', trim: true },
    invoiceUrl: { type: String, default: '', trim: true },
    checkedIn: { type: Boolean, default: false },
    lastCheckInTime: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
  },
  { timestamps: true, collection: 'konfhubtickets' }
);

export const KonfhubTicket: Model<IKonfhubTicket> =
  models.KonfhubTicket || model<IKonfhubTicket>('KonfhubTicket', KonfhubTicketSchema);

export interface IAccommodationTicket extends Document {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  ticketName: string;
  days: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  ticketUrl?: string;
  invoiceUrl?: string;
  checkedIn: boolean;
  lastCheckInTime?: string;
  status: 'Active' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const AccommodationTicketSchema = new Schema<IAccommodationTicket>(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    attendeeName: { type: String, default: '', trim: true },
    ticketName: { type: String, required: true, trim: true },
    days: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR', trim: true },
    paymentId: { type: String, default: '', trim: true },
    ticketUrl: { type: String, default: '', trim: true },
    invoiceUrl: { type: String, default: '', trim: true },
    checkedIn: { type: Boolean, default: false },
    lastCheckInTime: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
  },
  { timestamps: true, collection: 'accommodationtickets' }
);

export const AccommodationTicket: Model<IAccommodationTicket> =
  models.AccommodationTicket ||
  model<IAccommodationTicket>('AccommodationTicket', AccommodationTicketSchema);

export interface ICertificate extends Document {
  userEmail: string;
  item: string;
  type: 'workshop' | 'event';
  released: boolean;
  link?: string;
  issuedAt?: string;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    userEmail: { type: String, required: true, lowercase: true, index: true },
    item: { type: String, required: true },
    type: { type: String, enum: ['workshop', 'event'], default: 'event' },
    released: { type: Boolean, default: false },
    link: { type: String, default: '' },
    issuedAt: { type: String, default: '' },
  },
  { timestamps: true, collection: 'certificates' }
);

export const Certificate: Model<ICertificate> =
  models.Certificate || model<ICertificate>('Certificate', CertificateSchema);
