import { Order, Customer, OrderItem, Product } from '../types/order';

const customers: Customer[] = [
  {
    id: '1',
    name: 'Sagar Patil',
    email: 'sagar.123@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main Street',
    city: 'New York',
    postalCode: '10001'
  },
  {
    id: '2',
    name: 'Himanchu Shetty',
    email: 'himanchu.shetty@email.com',
    phone: '+1 (555) 987-6543',
    address: '456 Oak Avenue',
    city: 'Los Angeles',
    postalCode: '90210'
  },
  {
    id: '3',
    name: 'Meghana Chowdhary',
    email: 'meghana.Chowdhary@email.com',
    phone: '+1 (555) 456-7890',
    address: '789 Pine Street',
    city: 'Chicago',
    postalCode: '60601'
  },
  {
    id: '4',
    name: 'Aryan kumar',
    email: 'aryan.kumar@email.com',
    phone: '+1 (555) 321-0987',
    address: '321 Elm Street',
    city: 'Miami',
    postalCode: '33101'
  },
  {
    id: '5',
    name: 'Sanvi Sharma',
    email: 'sanvi.sharma@email.com',
    phone: '+1 (555) 654-3210',
    address: '654 Maple Drive',
    city: 'Seattle',
    postalCode: '98101'
  }
];

export const products: Product[] = [
  { id: '1', name: 'Wireless Bluetooth Headphones', price: 199.99, category: 'Electronics', stock: 50, description: 'Premium noise-cancelling headphones' },
  { id: '2', name: 'Smartphone Protective Case', price: 29.99, category: 'Accessories', stock: 100, description: 'Durable phone protection' },
  { id: '3', name: 'Portable Bluetooth Speaker', price: 79.99, category: 'Electronics', stock: 30, description: 'High-quality portable audio' },
  { id: '4', name: 'USB-C Charging Cable', price: 19.99, category: 'Accessories', stock: 200, description: 'Fast charging cable' },
  { id: '5', name: 'Wireless Power Bank', price: 49.99, category: 'Electronics', stock: 75, description: '10000mAh portable charger' },
  { id: '6', name: 'Adjustable Laptop Stand', price: 89.99, category: 'Office', stock: 40, description: 'Ergonomic laptop support' },
  { id: '7', name: 'Wireless Gaming Mouse', price: 39.99, category: 'Electronics', stock: 60, description: 'High-precision gaming mouse' },
  { id: '8', name: 'Mechanical Keyboard', price: 129.99, category: 'Electronics', stock: 25, description: 'RGB backlit mechanical keyboard' },
  { id: '9', name: 'Desk Organizer Set', price: 24.99, category: 'Office', stock: 80, description: 'Complete desk organization solution' },
  { id: '10', name: 'LED Desk Lamp', price: 59.99, category: 'Office', stock: 35, description: 'Adjustable LED lighting' }
];

export const generateMockOrders = (): Order[] => {
  const orders: Order[] = [];
  const statuses: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  const priorities = ['low', 'medium', 'high'] as const;
  const paymentMethods = ['Credit Card', 'PayPal', 'Bank Transfer', 'Cash on Delivery'];
  const paymentStatuses = ['pending', 'paid', 'failed', 'refunded'] as const;
  
  for (let i = 1; i <= 25; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const numItems = Math.floor(Math.random() * 4) + 1;
    const orderItems: OrderItem[] = [];
    
    for (let j = 0; j < numItems; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      orderItems.push({
        id: `${i}-${j}`,
        name: product.name,
        price: product.price,
        quantity,
        category: product.category
      });
    }
    
    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const shippingCost = subtotal > 100 ? 0 : 9.99; // Free shipping over $100
    const total = subtotal + tax + shippingCost;
    
    const createdDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Last 30 days
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    orders.push({
      id: i.toString(),
      orderNumber: `ORD-${String(i).padStart(6, '0')}`,
      customer,
      items: orderItems,
      subtotal,
      tax,
      shippingCost,
      total,
      status,
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      createdAt: createdDate,
      updatedAt: createdDate,
      estimatedDelivery: new Date(createdDate.getTime() + (5 + Math.random() * 10) * 24 * 60 * 60 * 1000),
      notes: Math.random() > 0.7 ? 'Special handling required' : undefined,
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      paymentStatus: paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)]
    });
  }
  
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};