import React from 'react';
import { Order } from '../types/order';
import { formatCurrency, formatDate, getStatusColor, getPriorityColor, getPaymentStatusColor } from '../utils/orderUtils';
import { X, User, Mail, Phone, MapPin, Package, Calendar, Truck, CreditCard, AlertTriangle, FileText } from 'lucide-react';

interface OrderDetailsProps {
  order: Order;
  onClose: () => void;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(order.priority)}`}>
              {order.priority === 'high' && <AlertTriangle size={14} className="mr-1" />}
              {order.priority.toUpperCase()} PRIORITY
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Order Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-1">
                {order.orderNumber}
              </h3>
              <p className="text-gray-500">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
              {order.paymentStatus && (
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPaymentStatusColor(order.paymentStatus)}`}>
                  <CreditCard size={14} className="mr-1" />
                  Payment: {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                </span>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Customer Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <User size={20} className="mr-2 text-gray-400" />
                Customer Information
              </h4>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center">
                  <User size={16} className="mr-3 text-gray-400" />
                  <span className="font-medium">{order.customer.name}</span>
                </div>
                <div className="flex items-center">
                  <Mail size={16} className="mr-3 text-gray-400" />
                  {order.customer.email}
                </div>
                <div className="flex items-center">
                  <Phone size={16} className="mr-3 text-gray-400" />
                  {order.customer.phone}
                </div>
                <div className="flex items-start">
                  <MapPin size={16} className="mr-3 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div>{order.customer.address}</div>
                    {order.customer.city && order.customer.postalCode && (
                      <div>{order.customer.city}, {order.customer.postalCode}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Order Timeline & Payment */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Calendar size={20} className="mr-2 text-gray-400" />
                  Order Timeline
                </h4>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-3 text-gray-400" />
                    Created: {formatDate(order.createdAt)}
                  </div>
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-3 text-gray-400" />
                    Updated: {formatDate(order.updatedAt)}
                  </div>
                  {order.estimatedDelivery && (
                    <div className="flex items-center">
                      <Truck size={16} className="mr-3 text-gray-400" />
                      Est. Delivery: {formatDate(order.estimatedDelivery)}
                    </div>
                  )}
                </div>
              </div>

              {order.paymentMethod && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                    <CreditCard size={20} className="mr-2 text-gray-400" />
                    Payment Information
                  </h4>
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center">
                      <CreditCard size={16} className="mr-3 text-gray-400" />
                      Method: {order.paymentMethod}
                    </div>
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPaymentStatusColor(order.paymentStatus || 'pending')}`}>
                        Status: {(order.paymentStatus || 'pending').charAt(0).toUpperCase() + (order.paymentStatus || 'pending').slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Notes */}
          {order.notes && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <FileText size={20} className="mr-2 text-gray-400" />
                Order Notes
              </h4>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">{order.notes}</p>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
              <Package size={20} className="mr-2 text-gray-400" />
              Order Items ({order.items.length})
            </h4>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Item</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Category</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Price</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Qty</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">{item.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {item.category && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {item.category}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 text-right">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 text-right">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                        {formatCurrency(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Order Summary */}
            <div className="mt-6 bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="text-gray-900 font-medium">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%):</span>
                  <span className="text-gray-900 font-medium">{formatCurrency(order.tax)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping:</span>
                  <span className="text-gray-900 font-medium">
                    {order.shippingCost === 0 ? 'FREE' : formatCurrency(order.shippingCost)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <span className="text-lg font-bold text-gray-900">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};