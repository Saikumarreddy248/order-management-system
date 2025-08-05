import React from 'react';
import { Order, OrderStatus } from '../types/order';
import { formatCurrency, formatDate, getStatusColor, getPriorityColor, getPaymentStatusColor } from '../utils/orderUtils';
import { User, Mail, Phone, MapPin, Package, Eye, AlertTriangle, CreditCard } from 'lucide-react';

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onViewDetails: (order: Order) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ 
  order, 
  onUpdateStatus, 
  onViewDetails 
}) => {
  const statusOptions: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all duration-200 hover:shadow-md">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {order.orderNumber}
            </h3>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(order.priority)}`}>
              {order.priority === 'high' && <AlertTriangle size={12} className="mr-1" />}
              {order.priority.toUpperCase()}
            </span>
          </div>
          <p className="text-sm text-gray-500">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>
          {order.paymentStatus && (
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPaymentStatusColor(order.paymentStatus)}`}>
              <CreditCard size={10} className="mr-1" />
              {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <User size={16} className="mr-2 text-gray-400" />
          {order.customer.name}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Mail size={16} className="mr-2 text-gray-400" />
          {order.customer.email}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Phone size={16} className="mr-2 text-gray-400" />
          {order.customer.phone}
        </div>
        <div className="flex items-start text-sm text-gray-600">
          <MapPin size={16} className="mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
          <div>
            {order.customer.address}
            {order.customer.city && order.customer.postalCode && (
              <div>{order.customer.city}, {order.customer.postalCode}</div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <Package size={16} className="mr-2 text-gray-400" />
          {order.items.length} item{order.items.length > 1 ? 's' : ''}
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span className="text-gray-900">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tax:</span>
            <span className="text-gray-900">{formatCurrency(order.tax)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Shipping:</span>
            <span className="text-gray-900">
              {order.shippingCost === 0 ? 'FREE' : formatCurrency(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span className="text-gray-900">Total:</span>
            <span className="text-gray-900">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {order.notes && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">{order.notes}</p>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <select
          value={order.status}
          onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
        
        <button
          onClick={() => onViewDetails(order)}
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
        >
          <Eye size={16} className="mr-1" />
          View Details
        </button>
      </div>
    </div>
  );
};