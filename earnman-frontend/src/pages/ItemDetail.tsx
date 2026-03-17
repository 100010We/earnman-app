import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getItem, purchaseItem, deleteItem } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MarketplaceItem } from '../types';
import { DollarSign, User, Clock, ArrowLeft, Trash2, ShoppingCart, Tag, Store } from 'lucide-react';

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<MarketplaceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      getItem(Number(id))
        .then(setItem)
        .catch(() => setError('Item not found'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handlePurchase = async () => {
    if (!confirm('Are you sure you want to purchase this item?')) return;
    setActionLoading(true);
    setError('');
    try {
      await purchaseItem(Number(id));
      const updated = await getItem(Number(id));
      setItem(updated);
      setSuccess('Purchase successful! Contact the seller to arrange pickup.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to remove this listing?')) return;
    setActionLoading(true);
    try {
      await deleteItem(Number(id));
      navigate('/marketplace');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      setActionLoading(false);
    }
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-JM', { style: 'currency', currency: 'JMD', minimumFractionDigits: 0 }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-green-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Item not found</p>
      </div>
    );
  }

  const isSeller = user?.id === item.seller_id;
  const commission = item.price * 0.05;
  const sellerReceives = item.price - commission;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button onClick={() => navigate('/marketplace')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </button>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>
        )}

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Image */}
          <div className="h-64 bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center">
            {item.image_url ? (
              <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <Store className="h-24 w-24 text-gray-300" />
            )}
          </div>

          <div className="p-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">{item.category}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {item.status.toUpperCase()}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-800">{item.title}</h1>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">Price</p>
                <p className="text-3xl font-bold text-green-700">{formatPrice(item.price)}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Tag className="h-4 w-4 text-gray-400" />
                <span>Condition: {item.condition}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>Listed {new Date(item.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-4 w-4 text-gray-400" />
                <span>Seller: {item.seller_name}</span>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="font-semibold text-gray-700 mb-2">Description</h2>
              <p className="text-gray-600 whitespace-pre-wrap">{item.description}</p>
            </div>

            {/* Payment Info for seller */}
            {isSeller && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <h3 className="font-semibold text-gray-700 mb-3">Sale Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Listing Price</span>
                    <span className="font-medium">{formatPrice(item.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Platform Commission (5%)</span>
                    <span className="font-medium text-red-500">-{formatPrice(commission)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">You Receive</span>
                    <span className="font-bold text-green-700">{formatPrice(sellerReceives)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {user && item.status === 'available' && (
              <div className="flex flex-wrap gap-3">
                {!isSeller && (
                  <button
                    onClick={handlePurchase}
                    disabled={actionLoading}
                    className="bg-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50 flex items-center gap-2"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    Buy Now ({formatPrice(item.price)})
                  </button>
                )}
                {isSeller && (
                  <button
                    onClick={handleDelete}
                    disabled={actionLoading}
                    className="bg-red-100 text-red-700 px-6 py-3 rounded-lg font-semibold hover:bg-red-200 disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove Listing
                  </button>
                )}
              </div>
            )}

            {!user && item.status === 'available' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-yellow-800">
                  <a href="/login" className="font-semibold underline">Sign in</a> to purchase this item
                </p>
              </div>
            )}

            {item.status === 'sold' && (
              <div className="bg-gray-100 rounded-lg p-4 text-center">
                <p className="text-gray-600 font-semibold">This item has been sold</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
