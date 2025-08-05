import { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types/order';
import { generateMockOrders } from '../utils/mockData';

export const useRealTimeOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize with mock data
    const initialOrders = generateMockOrders();
    setOrders(initialOrders);
    setLoading(false);

    // Simulate real-time updates every 15 seconds
    const interval = setInterval(() => {
      setOrders(prevOrders => {
        const updatedOrders = [...prevOrders];
        // Randomly update 1-3 orders
        const numToUpdate = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < numToUpdate; i++) {
          const randomIndex = Math.floor(Math.random() * updatedOrders.length);
          const order = updatedOrders[randomIndex];
          
          // Progress orders through their lifecycle
          let newStatus = order.status;
          
          if (order.status === 'pending' && Math.random() > 0.7) {
            newStatus = 'confirmed';
          } else if (order.status === 'confirmed' && Math.random() > 0.6) {
            newStatus = 'processing';
          } else if (order.status === 'processing' && Math.random() > 0.5) {
            newStatus = 'shipped';
          } else if (order.status === 'shipped' && Math.random() > 0.8) {
            newStatus = 'delivered';
          }
          
          if (newStatus !== order.status) {
            updatedOrders[randomIndex] = {
              ...order,
              status: newStatus,
              updatedAt: new Date(),
              // Update payment status when order is confirmed
              paymentStatus: newStatus === 'confirmed' ? 'paid' : order.paymentStatus
            };
          }
        }
        
        return updatedOrders;
      });
    }, 15000); // Update every 15 seconds

    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === orderId
          ? { 
              ...order, 
              status, 
              updatedAt: new Date(),
              // Auto-update payment status based on order status
              paymentStatus: status === 'confirmed' ? 'paid' : 
                           status === 'cancelled' ? 'refunded' : 
                           order.paymentStatus
            }
          : order
      )
    );
  };

  const addOrder = (newOrderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: Order = {
      ...newOrderData,
      id: Date.now().toString(),
      orderNumber: `ORD-${String(orders.length + 1).padStart(6, '0')}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setOrders(prevOrders => [newOrder, ...prevOrders]);
  };

  return {
    orders,
    loading,
    updateOrderStatus,
    addOrder
  };
};