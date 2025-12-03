'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import {
  DashboardIcon,
  HomeIcon,
  CalendarIcon,
  ArchiveIcon,
  CardStackIcon,
  TokensIcon,
  ExitIcon,
  MagnifyingGlassIcon,
  GearIcon,
  ReloadIcon
} from '@radix-ui/react-icons';

interface Room {
  id: number;
  name: string;
  type: string;
  capacity: number;
  rate: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Booking {
  id: number;
  room_id: number;
  room_name: string;
  tenant: string;
  client_name: string;
  contact: string;
  client_contact: string;
  email: string;
  start_date: string;
  lease_start: string;
  end_date: string;
  lease_end: string;
  duration_months: number;
  rent: number;
  monthly_rent: number;
  security_deposit: number;
  total_paid: number;
  balance: number;
  notes: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  department: string;
  stock: number;
  price: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Payment {
  id: number;
  lease_id: number;
  booking_id: number;
  amount: number;
  payment_method: string;
  payment_type: string;
  receipt_number: string;
  notes: string;
  payment_date: string;
  created_at: string;
  updated_at: string;
}

interface Credit {
  id: number;
  lease_id: number;
  booking_id: number;
  amount: number;
  reason: string;
  reference: string;
  notes: string;
  credit_date: string;
  created_at: string;
  updated_at: string;
}

interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  activeBookings: number;
  totalRevenue: number;
  totalInventoryValue: number;
  lowStockItems: number;
}

// Icon components
const RoomsIcon = () => (
  <div className="rounded-full bg-primary/10 p-3">
    <HomeIcon className="w-6 h-6 text-primary" />
  </div>
);

const BookingsIcon = () => (
  <div className="rounded-full bg-blue/10 p-3">
    <CalendarIcon className="w-6 h-6 text-blue" />
  </div>
);

const RevenueIcon = () => (
  <div className="rounded-full bg-green/10 p-3">
    <TokensIcon className="w-6 h-6 text-green" />
  </div>
);

const InventoryIcon = () => (
  <div className="rounded-full bg-orange-400/10 p-3">
    <ArchiveIcon className="w-6 h-6 text-orange-400" />
  </div>
);

// Overview Card Component
interface OverviewCardProps {
  label: string;
  value: string | number;
  Icon: () => React.JSX.Element;
  subtitle?: string;
}

const OverviewCard = ({ label, value, Icon, subtitle }: OverviewCardProps) => {
  return (
    <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-200">
      <Icon />

      <div className="mt-6">
        <div className="mb-1.5 text-2xl font-bold text-gray-900">
          {value}
        </div>
        <div className="text-sm font-medium text-gray-700">{label}</div>
        {subtitle && (
          <div className="mt-1 text-sm text-gray-600">{subtitle}</div>
        )}
      </div>
    </div>
  );
};

// Table Component
interface TableProps {
  title: string;
  children: React.ReactNode;
  count?: number;
}

const TableCard = ({ title, children, count }: TableProps) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {title} {count !== undefined && `(${count})`}
        </h2>
      </div>
      <div className="overflow-x-auto">
        {children}
      </div>
    </div>
  );
};

// Sidebar component
const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: 'overview' | 'rooms' | 'bookings' | 'inventory' | 'payments' | 'credits') => void }) => {
  const handleLogout = () => {
    // Add your logout logic here
    if (confirm('Are you sure you want to logout?')) {
      // Implement logout functionality
      alert('Logout functionality would be implemented here');
    }
  };

  return (
    <div className="fixed left-0 top-0 h-full w-72 bg-white border-r border-gray-200 shadow-lg flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-gray-50 to-white">
        <div className="flex items-start gap-4 mb-3">
          <img 
            src="/logo.png" 
            alt="ASCOT Logo" 
            className="w-14 h-14 rounded shadow-sm"
          />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">ASCOT</h1>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Admin Dashboard</p>
          </div>
        </div>
        <p className="text-xs text-gray-600 font-medium ml-0">SmartStock System</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-6 overflow-y-auto">
        <div className="space-y-1">
          {[
            { id: 'overview' as const, label: 'Dashboard', icon: DashboardIcon },
            { id: 'rooms' as const, label: 'Rooms', icon: HomeIcon },
            { id: 'bookings' as const, label: 'Bookings', icon: CalendarIcon },
            { id: 'inventory' as const, label: 'Inventory', icon: ArchiveIcon },
            { id: 'payments' as const, label: 'Payments', icon: CardStackIcon },
            { id: 'credits' as const, label: 'Credits', icon: TokensIcon },
          ].map((item) => {
            const IconComponent = item.icon;
            return (
              <Button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                variant={activeTab === item.id ? "default" : "ghost"}
                className={`w-full justify-start gap-3 h-12 px-4 rounded-lg font-medium text-base transition-all ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <IconComponent className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </nav>

      {/* User Profile & Logout */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <div className="bg-white rounded-lg p-4 mb-3 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
              <span className="text-white font-bold text-lg">JS</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">John Smith</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
        </div>
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start gap-3 h-10 px-4 text-red-600 hover:bg-red-50 hover:text-red-700 font-medium rounded-lg transition-all"
        >
          <ExitIcon className="w-5 h-5" />
          <span className="truncate">Logout</span>
        </Button>
      </div>
    </div>
  );
};

// Header component
const Header = ({ title, subtitle }: { title: string, subtitle?: string }) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-700">
            <GearIcon className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-700">
            <MagnifyingGlassIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    activeBookings: 0,
    totalRevenue: 0,
    totalInventoryValue: 0,
    lowStockItems: 0,
  });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [credits, setCredits] = useState<Credit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'rooms' | 'bookings' | 'inventory' | 'payments' | 'credits'>('overview');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch rooms
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('*')
        .order('id', { ascending: true });

      if (roomsError) throw roomsError;

      // Fetch bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .order('id', { ascending: false });

      if (bookingsError) throw bookingsError;

      // Fetch inventory
      const { data: inventoryData, error: inventoryError } = await supabase
        .from('inventory')
        .select('*')
        .order('id', { ascending: true });

      if (inventoryError) throw inventoryError;

      // Fetch payments
      const { data: paymentsData, error: paymentsError } = await supabase
        .from('payments')
        .select('*')
        .order('payment_date', { ascending: false });

      if (paymentsError) throw paymentsError;

      // Fetch credits
      const { data: creditsData, error: creditsError } = await supabase
        .from('credits')
        .select('*')
        .order('credit_date', { ascending: false });

      if (creditsError) throw creditsError;

      setRooms(roomsData || []);
      setBookings(bookingsData || []);
      setInventory(inventoryData || []);
      setPayments(paymentsData || []);
      setCredits(creditsData || []);

      // Calculate statistics
      const availableRooms = (roomsData || []).filter(r => r.status === 'Available').length;
      const occupiedRooms = (roomsData || []).filter(r => r.status === 'Occupied').length;
      const activeBookings = (bookingsData || []).filter(b => b.status === 'Active').length;
      const totalRevenue = (paymentsData || []).reduce((sum, p) => sum + Number(p.amount), 0);
      const totalInventoryValue = (inventoryData || []).reduce((sum, i) => sum + (Number(i.price) * Number(i.stock)), 0);
      const lowStockItems = (inventoryData || []).filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock').length;

      setStats({
        totalRooms: (roomsData || []).length,
        availableRooms,
        occupiedRooms,
        activeBookings,
        totalRevenue,
        totalInventoryValue,
        lowStockItems,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'overview': return { title: 'Dashboard', subtitle: 'Welcome back! Here\'s what\'s happening.' };
      case 'rooms': return { title: 'Rooms Management', subtitle: 'Manage room inventory and availability' };
      case 'bookings': return { title: 'Bookings Overview', subtitle: 'Track and manage all bookings' };
      case 'inventory': return { title: 'Inventory Management', subtitle: 'Monitor stock levels and supplies' };
      case 'payments': return { title: 'Payments History', subtitle: 'View all payment transactions' };
      case 'credits': return { title: 'Credits & Refunds', subtitle: 'Manage customer credits and refunds' };
      default: return { title: 'Dashboard' };
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="flex-1 ml-72">
          <Header {...getPageTitle()} />
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-4 text-gray-700">Loading dashboard data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="flex-1 ml-72">
          <Header {...getPageTitle()} />
          <div className="p-6">
            <div className="rounded-lg bg-red-50 border border-red-200 p-6">
              <p className="text-red-800">Error: {error}</p>
              <Button
                onClick={fetchAllData}
                variant="destructive"
                className="mt-4"
              >
                <ReloadIcon className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main Content */}
      <div className="flex-1 ml-72 flex flex-col">
        <Header {...getPageTitle()} />
        
        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">
          {/* Tab Content */}
          {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Overview Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:gap-7.5">
            <OverviewCard
              label="Total Rooms"
              value={stats.totalRooms}
              Icon={RoomsIcon}
              subtitle={`${stats.availableRooms} Available`}
            />
            <OverviewCard
              label="Active Bookings"
              value={stats.activeBookings}
              Icon={BookingsIcon}
              subtitle={`${stats.occupiedRooms} Occupied`}
            />
            <OverviewCard
              label="Total Revenue"
              value={formatCurrency(stats.totalRevenue)}
              Icon={RevenueIcon}
              subtitle={`${payments.length} Payments`}
            />
            <OverviewCard
              label="Inventory Value"
              value={formatCurrency(stats.totalInventoryValue)}
              Icon={InventoryIcon}
              subtitle={`${stats.lowStockItems} Low Stock`}
            />
          </div>

          {/* Recent Activity Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Bookings */}
            <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-200">
              <h3 className="mb-6 text-xl font-bold text-gray-900">
                Recent Bookings
              </h3>
              <div className="space-y-4">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="flex items-center gap-4 border-l-4 border-blue pl-4">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {booking.client_name || booking.tenant}
                      </p>
                      <p className="text-sm text-gray-600">
                        {booking.room_name} - {booking.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {formatDate(booking.lease_start || booking.start_date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-200">
              <h3 className="mb-6 text-xl font-bold text-gray-900">
                Recent Payments
              </h3>
              <div className="space-y-4">
                {payments.slice(0, 5).map((payment) => (
                  <div key={payment.id} className="flex items-center gap-4 border-l-4 border-green pl-4">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {payment.payment_method}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {formatDate(payment.payment_date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rooms Tab */}
      {activeTab === 'rooms' && (
        <TableCard title="Rooms" count={rooms.length}>
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Name</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Type</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Capacity</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Rate</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.id} className="border-b border-gray-200">
                  <td className="py-4 px-4 text-sm text-gray-900">{room.id}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">{room.name}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{room.type}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{room.capacity}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{formatCurrency(room.rate)}</td>
                  <td className="py-4 px-4">
                    <div className={`max-w-fit rounded-full px-3.5 py-1 text-sm font-medium ${
                      room.status === 'Available'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {room.status}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <TableCard title="Bookings" count={bookings.length}>
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Client</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Room</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Contact</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Lease Period</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Monthly Rent</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Balance</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-b border-gray-200">
                  <td className="py-4 px-4 text-sm text-gray-900">{booking.id}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">
                    {booking.client_name || booking.tenant}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">{booking.room_name}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {booking.client_contact || booking.contact}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {formatDate(booking.lease_start || booking.start_date)} - {formatDate(booking.lease_end || booking.end_date)}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {formatCurrency(booking.monthly_rent || booking.rent)}
                  </td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">
                    {formatCurrency(booking.balance)}
                  </td>
                  <td className="py-4 px-4">
                    <div className={`max-w-fit rounded-full px-3.5 py-1 text-sm font-medium ${
                      booking.status === 'Active'
                        ? 'bg-green-100 text-green-800'
                        : booking.status === 'Paid'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {booking.status}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <TableCard title="Inventory" count={inventory.length}>
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Name</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Category</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Department</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Stock</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Price</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Total Value</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.id} className="border-b border-gray-200">
                  <td className="py-4 px-4 text-sm text-gray-900">{item.id}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">{item.name}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{item.category}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{item.department}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{item.stock}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{formatCurrency(item.price)}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">
                    {formatCurrency(item.price * item.stock)}
                  </td>
                  <td className="py-4 px-4">
                    <div className={`max-w-fit rounded-full px-3.5 py-1 text-sm font-medium ${
                      item.status === 'In Stock'
                        ? 'bg-green-100 text-green-800'
                        : item.status === 'Low Stock'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <TableCard title="Payments" count={payments.length}>
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Booking ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Amount</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Method</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Type</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Receipt</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-gray-200">
                  <td className="py-4 px-4 text-sm text-gray-900">{payment.id}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {payment.booking_id || payment.lease_id}
                  </td>
                  <td className="py-4 px-4 text-sm font-medium text-green-600">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">{payment.payment_method}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{payment.payment_type}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{payment.receipt_number}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {formatDate(payment.payment_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}

      {/* Credits Tab */}
      {activeTab === 'credits' && (
        <TableCard title="Credits" count={credits.length}>
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Booking ID</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Amount</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Reason</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Reference</th>
                <th className="py-4 px-4 text-left text-sm font-medium text-gray-900">Date</th>
              </tr>
            </thead>
            <tbody>
              {credits.map((credit) => (
                <tr key={credit.id} className="border-b border-gray-200">
                  <td className="py-4 px-4 text-sm text-gray-900">{credit.id}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {credit.booking_id || credit.lease_id}
                  </td>
                  <td className="py-4 px-4 text-sm font-medium text-blue-600">
                    {formatCurrency(credit.amount)}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">{credit.reason}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{credit.reference}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">
                    {formatDate(credit.credit_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}
        </div>
      </div>
    </div>
  );
}
