import React from 'react';
import { OrderStats } from '../types/order';
import { formatCurrency } from '../utils/orderUtils';
import { 
  ShoppingCart, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Package, 
  XCircle, 
  DollarSign,
  TrendingUp,
  Users,
  Calendar
} from 'lucide-react';

interface DashboardProps {
  stats: OrderStats;
}

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  bgColor,
  subtitle 
}: { 
  title: string; 
  value: string | number; 
  icon: React.ElementType; 
  color: string;
  bgColor: string;
  subtitle?: string;
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all duration-200 hover:shadow-md hover:scale-105">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      <div className={`${bgColor} ${color} p-3 rounded-lg flex-shrink-0`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Orders"
          value={stats.total}
          icon={ShoppingCart}
          color="text-blue-600"
          bgColor="bg-blue-50"
          subtitle="All time orders"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={DollarSign}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
          subtitle="Current month"
        />
        <StatCard
          title="Average Order Value"
          value={formatCurrency(stats.avgOrderValue)}
          icon={TrendingUp}
          color="text-teal-600"
          bgColor="bg-teal-50"
          subtitle="Per order"
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          color="text-purple-600"
          bgColor="bg-purple-50"
          subtitle="Unique customers"
        />
      </div>

      {/* Order Status Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
        />
        <StatCard
          title="Confirmed"
          value={stats.confirmed}
          icon={CheckCircle2}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon={Package}
          color="text-purple-600"
          bgColor="bg-purple-50"
        />
        <StatCard
          title="Shipped"
          value={stats.shipped}
          icon={Truck}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon={CheckCircle2}
          color="text-green-600"
          bgColor="bg-green-50"
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          icon={XCircle}
          color="text-red-600"
          bgColor="bg-red-50"
        />
      </div>

      {/* Today's Performance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Calendar className="mr-2 text-gray-400" size={20} />
            Today's Performance
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-green-600">Today's Revenue</p>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(stats.todayRevenue)}</p>
            </div>
            <DollarSign className="text-green-600" size={32} />
          </div>
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-blue-600">Orders Today</p>
              <p className="text-2xl font-bold text-blue-900">
                {/* Calculate today's orders from revenue and avg order value */}
                {stats.todayRevenue > 0 && stats.avgOrderValue > 0 
                  ? Math.round(stats.todayRevenue / stats.avgOrderValue) 
                  : 0}
              </p>
            </div>
            <ShoppingCart className="text-blue-600" size={32} />
          </div>
        </div>
      </div>
    </div>
  );
};