import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTask, acceptTask, startTask, completeTask, payForTask, deleteTask } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import { MapPin, DollarSign, User, Clock, ArrowLeft, Trash2 } from 'lucide-react';

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      getTask(Number(id))
        .then(setTask)
        .catch(() => setError('Task not found'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleAction = async (action: () => Promise<Task>, successMsg: string) => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const updated = await action();
      setTask(updated);
      setSuccess(successMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setActionLoading(true);
    try {
      await deleteTask(Number(id));
      navigate('/tasks');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      setActionLoading(false);
    }
  };

  const handlePay = async () => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await payForTask(Number(id));
      const updated = await getTask(Number(id));
      setTask(updated);
      setSuccess('Payment successful! Worker has been paid.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setActionLoading(false);
    }
  };

  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-JM', { style: 'currency', currency: 'JMD', minimumFractionDigits: 0 }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'paid': return 'bg-gray-100 text-gray-800';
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

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Task not found</p>
      </div>
    );
  }

  const isOwner = user?.id === task.poster_id;
  const isWorker = user?.id === task.worker_id;
  const commission = task.budget * task.commission_rate;
  const workerPay = task.budget - commission;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button onClick={() => navigate('/tasks')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Tasks
        </button>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>
        )}

        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3 ${getStatusColor(task.status)}`}>
                {task.status.replace('_', ' ').toUpperCase()}
              </span>
              <h1 className="text-3xl font-bold text-gray-800">{task.title}</h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Budget</p>
              <p className="text-2xl font-bold text-green-700">{formatBudget(task.budget)}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span>{task.location}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>Posted {new Date(task.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <User className="h-4 w-4 text-gray-400" />
              <span>Posted by {task.poster_name}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign className="h-4 w-4 text-gray-400" />
              <span>Category: {task.category}</span>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-semibold text-gray-700 mb-2">Description</h2>
            <p className="text-gray-600 whitespace-pre-wrap">{task.description}</p>
          </div>

          {/* Payment Breakdown */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-700 mb-3">Payment Breakdown</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Task Budget</span>
                <span className="font-medium">{formatBudget(task.budget)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Platform Commission ({(task.commission_rate * 100).toFixed(0)}%)</span>
                <span className="font-medium text-red-500">-{formatBudget(commission)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Worker Receives</span>
                <span className="font-bold text-green-700">{formatBudget(workerPay)}</span>
              </div>
            </div>
          </div>

          {/* Worker Info */}
          {task.worker_name && (
            <div className="bg-blue-50 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-blue-800 mb-1">Assigned Worker</h3>
              <p className="text-blue-700">{task.worker_name}</p>
            </div>
          )}

          {/* Action Buttons */}
          {user && (
            <div className="flex flex-wrap gap-3">
              {/* Open task - non-owner can accept */}
              {task.status === 'open' && !isOwner && (
                <button
                  onClick={() => handleAction(() => acceptTask(task.id), 'Task accepted! You can now start working.')}
                  disabled={actionLoading}
                  className="bg-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
                >
                  Accept Task
                </button>
              )}

              {/* Accepted task - worker can start */}
              {task.status === 'accepted' && isWorker && (
                <button
                  onClick={() => handleAction(() => startTask(task.id), 'Task started!')}
                  disabled={actionLoading}
                  className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 disabled:opacity-50"
                >
                  Start Working
                </button>
              )}

              {/* In progress or accepted - worker can complete */}
              {(task.status === 'accepted' || task.status === 'in_progress') && isWorker && (
                <button
                  onClick={() => handleAction(() => completeTask(task.id), 'Task marked as completed! Waiting for payment.')}
                  disabled={actionLoading}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50"
                >
                  Mark Complete
                </button>
              )}

              {/* Completed - owner can pay */}
              {task.status === 'completed' && isOwner && (
                <button
                  onClick={handlePay}
                  disabled={actionLoading}
                  className="bg-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
                >
                  Pay Worker ({formatBudget(task.budget)})
                </button>
              )}

              {/* Open - owner can delete */}
              {task.status === 'open' && isOwner && (
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="bg-red-100 text-red-700 px-6 py-3 rounded-lg font-semibold hover:bg-red-200 disabled:opacity-50 flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Task
                </button>
              )}
            </div>
          )}

          {!user && task.status === 'open' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
              <p className="text-yellow-800">
                <a href="/login" className="font-semibold underline">Sign in</a> to accept this task and start earning
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
