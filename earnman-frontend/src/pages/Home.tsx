import { Link } from 'react-router-dom';
import { Hammer, Store, DollarSign, Users, Wrench, Wifi, Leaf, ShoppingBag } from 'lucide-react';

const SERVICES = [
  { icon: Wrench, label: 'Fix Laptop', color: 'bg-green-100 text-green-700' },
  { icon: Wifi, label: 'Install WiFi', color: 'bg-yellow-100 text-yellow-700' },
  { icon: Leaf, label: 'Clean Yard', color: 'bg-emerald-100 text-emerald-700' },
  { icon: ShoppingBag, label: 'Run Errands', color: 'bg-orange-100 text-orange-700' },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-800 via-green-700 to-yellow-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
            Earn<span className="text-yellow-300">Man</span>
          </h1>
          <p className="text-xl md:text-2xl mb-2 font-light">
            Jamaica's Premier Task & Marketplace Platform
          </p>
          <p className="text-lg mb-8 text-green-100">
            Find someone fi help yuh or earn money doing tasks
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/tasks"
              className="bg-yellow-400 text-black px-8 py-4 rounded-xl text-lg font-bold hover:bg-yellow-300 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <Hammer className="h-5 w-5" />
              Browse Tasks
            </Link>
            <Link
              to="/marketplace"
              className="bg-black text-yellow-400 px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-900 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <Store className="h-5 w-5" />
              Sell Items
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-800">
            Popular Services
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {SERVICES.map((service) => (
              <Link
                key={service.label}
                to="/tasks/new"
                className="flex flex-col items-center p-6 rounded-2xl border-2 border-gray-100 hover:border-green-500 hover:shadow-lg transition-all"
              >
                <div className={`p-4 rounded-full ${service.color} mb-4`}>
                  <service.icon className="h-8 w-8" />
                </div>
                <span className="font-semibold text-gray-700">{service.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 text-gray-800">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Hammer className="h-8 w-8 text-green-700" />
              </div>
              <h3 className="text-xl font-bold mb-2">1. Post a Task</h3>
              <p className="text-gray-600">
                Describe what you need done, set your budget, and post it for workers to see
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-yellow-700" />
              </div>
              <h3 className="text-xl font-bold mb-2">2. Get It Done</h3>
              <p className="text-gray-600">
                A skilled worker accepts your task and gets it done professionally
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-green-700" />
              </div>
              <h3 className="text-xl font-bold mb-2">3. Pay Securely</h3>
              <p className="text-gray-600">
                Pay through the platform when the task is complete. 10% commission applies
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace CTA */}
      <section className="py-16 bg-gradient-to-r from-black to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Store className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Got Items You No Longer Need?</h2>
          <p className="text-lg text-gray-300 mb-8">
            Sell dem on EarnMan Marketplace! List your items and reach buyers across Jamaica
          </p>
          <Link
            to="/marketplace/sell"
            className="inline-block bg-yellow-400 text-black px-8 py-3 rounded-xl text-lg font-bold hover:bg-yellow-300 transition-colors"
          >
            Start Selling
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-black rounded-lg p-1.5">
              <Hammer className="h-5 w-5 text-yellow-400" />
            </div>
            <span className="text-xl font-bold">EarnMan</span>
          </div>
          <p className="text-green-300 text-sm">
            Jamaica's Task & Marketplace Platform | 10% Commission on Tasks | 5% on Marketplace
          </p>
          <p className="text-green-400 text-xs mt-2">Made with love in Jamaica</p>
        </div>
      </footer>
    </div>
  );
}
