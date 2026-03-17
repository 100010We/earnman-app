import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboard, getTasks, getItems } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Dashboard as DashboardType, Task, MarketplaceItem } from '../types';
import { DollarSign, Hammer, Store, TrendingUp, MapPin, Clock } from 'lucide-react';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<DashboardType | null>(null);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [myAccepted, setMyAccepted] = useState<Task[]>([]);
  const [myItems, setMyItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posted' | 'accepted' | 'items'>('posted');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadDashboard();
  }, [user, navigate]);

  const loadDashboard = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [dash, posted, accepted, items] = await Promise.all([
        getDashboard(user.id),
        getTasks({ poster_id: String(user.id), status: '' }),
        getTasks({ worker_id: String(user.id), status: '' }),
        getItems({ seller_id: String(user.id), status: '' }),
      ]);
      setDashboard(dash);
      setMyTasks(posted);
      setMyAccepted(accepted);
      setMyItems(items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-JM', { style: 'currency', currency: 'JMD', minimumFractionDigits: 0 }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'paid': return 'bg-gray-100 text-gray-800';
      case 'available': return 'bg-green-100 text-green-800';
      case 'sold': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-green-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500">Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Cards */}
        {dashboard && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-700" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Earned</p>
                  <p className="text-lg font-bold text-green-700">{formatCurrency(dashboard.total_earned)}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="bg-yellow-100 p-2 rounded-lg">
                  <DollarSign className="h-5 w-5 text-yellow-700" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Balance</p>
                  <p className="text-lg font-bold text-yellow-700">{formatCurrency(dashboard.user.balance)}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Hammer className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tasks Done</p>
                  <p className="text-lg font-bold text-blue-700">{dashboard.tasks_completed}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Store className="h-5 w-5 text-purple-700" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Items Sold</p>
                  <p className="text-lg font-bold text-purple-700">{dashboard.items_sold}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-3 mb-8">
          <Link
            to="/tasks/new"
            className="bg-green-700 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-800 transition-colors text-sm"
          >
            + Post Task
          </Link>
          <Link
            to="/marketplace/sell"
            className="bg-yellow-500 text-black px-5 py-2.5 rounded-lg font-semibold hover:bg-yellow-400 transition-colors text-sm"
          >
            + Sell Item
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('posted')}
            className={`px-6 py-3 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'posted' ? 'border-green-700 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            My Tasks ({myTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('accepted')}
            className={`px-6 py-3 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'accepted' ? 'border-green-700 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Accepted Jobs ({myAccepted.length})
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`px-6 py-3 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'items' ? 'border-green-700 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            My Items ({myItems.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'posted' && (
          <div className="space-y-3">
            {myTasks.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <p className="text-gray-500">You haven't posted any tasks yet.</p>
                <Link to="/tasks/new" className="text-green-700 font-semibold hover:underline">Post your first task</Link>
              </div>
            ) : (
              myTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  className="block bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(task.status)}`}>
                          {task.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-400">{task.category}</span>
                      </div>
                      <h3 className="font-semibold text-gray-800">{task.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{task.location}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(task.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <span className="text-green-700 font-bold">{formatCurrency(task.budget)}</span>
                  </div>
                  {task.worker_name && (
                    <p className="text-sm text-blue-600 mt-2">Worker: {task.worker_name}</p>
                  )}
                </Link>
              ))
            )}
          </div>
        )}

        {activeTab === 'accepted' && (
          <div className="space-y-3">
            {myAccepted.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <p className="text-gray-500">You haven't accepted any tasks yet.</p>
                <Link to="/tasks" className="text-green-700 font-semibold hover:underline">Browse available tasks</Link>
              </div>
            ) : (
              myAccepted.map((task) => (
                <Link
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  className="block bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(task.status)}`}>
                          {task.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-800">{task.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">Posted by {task.poster_name}</p>
                    </div>
                    <span className="text-green-700 font-bold">{formatCurrency(task.budget)}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-3">
            {myItems.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <p className="text-gray-500">You haven't listed any items yet.</p>
                <Link to="/marketplace/sell" className="text-green-700 font-semibold hover:underline">List your first item</Link>
              </div>
            ) : (
              myItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/marketplace/${item.id}`}
                  className="block bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(item.status)}`}>
                          {item.status.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-400">{item.category}</span>
                      </div>
                      <h3 className="font-semibold text-gray-800">{item.title}</h3>
                    </div>
                    <span className="text-green-700 font-bold">{formatCurrency(item.price)}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
