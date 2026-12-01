export interface AccountUser { id: string; name: string; email: string; phone: string; avatarUrl: string | null; preferences: { orderUpdates: boolean; marketing: boolean }; createdAt: string; }
export interface Address { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; region: string; postalCode: string; country: string; isDefault: boolean; }
export interface Product { id: string; slug: string; name: string; description: string; image: string; price: number; currency: string; category?: string; stock: number | null; available: boolean; }
export interface CartData { lines: { product: Product; quantity: number; lineTotal: number }[]; total: number; revision: number; currency: string; }
export interface OrderData { id: string; number: string; lines: { productId: string; name: string; image: string; quantity: number; unitPrice: number }[]; total: number; currency: string; address: Omit<Address, 'id' | 'label' | 'isDefault'>; status: string; paymentMethod: string; paymentStatus: string; carrier: string | null; trackingNumber: string | null; trackingUrl: string | null; createdAt: string; }
export interface ReviewData { id: string; orderId: string; productId: string; productName: string; rating: number; title: string; body: string; createdAt: string; }
export interface NotificationData { id: string; title: string; message: string; href: string; read: boolean; createdAt: string; }
export interface PageData<T> { items: T[]; nextCursor: string | null; }
export const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value / 100);
export const dateLabel = (value: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value));
