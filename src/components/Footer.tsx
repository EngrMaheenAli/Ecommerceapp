import React from 'react';
import { Mail, Phone, MapPin, Shield, CreditCard, RefreshCw, Truck, Facebook, Twitter, Instagram, Youtube } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-white text-gray-600 pt-16 pb-8 border-t border-gray-200" id="main-footer">
      {/* High-fidelity USP banner in footer top */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-gray-150">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start space-x-4">
            <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-500">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-900 font-bold text-base">Free Global Shipping</h4>
              <p className="text-gray-500 text-sm mt-1">On all orders over $50.00 with secure tracking.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-500">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-900 font-bold text-base">30-Day Easy Returns</h4>
              <p className="text-gray-500 text-sm mt-1">No questions asked, print return labels easily.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-500">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-900 font-bold text-base">100% Secure Checkout</h4>
              <p className="text-gray-500 text-sm mt-1">Equipped with 256-bit SSL financial encryption.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="bg-red-600 text-white px-2.5 py-1 rounded font-black text-lg">RED</span>
              <span className="text-gray-900 font-black text-lg tracking-tight">STORE</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Our purpose is to make the beauty and comfort of premium athletics and lifestyle apparel accessible to everyone, everywhere. 
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white transition duration-150 cursor-pointer" title="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white transition duration-150 cursor-pointer" title="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white transition duration-150 cursor-pointer" title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-600 hover:text-white transition duration-150 cursor-pointer" title="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-gray-900 font-bold text-sm tracking-widest uppercase mb-4">Quick Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('home')} className="text-gray-500 hover:text-red-600 transition cursor-pointer">Home</button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="text-gray-500 hover:text-red-600 transition cursor-pointer">All Products</button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="text-gray-500 hover:text-red-600 transition cursor-pointer">Contact Us</button>
              </li>
              <li>
                <button onClick={() => onNavigate('cart')} className="text-gray-500 hover:text-red-600 transition cursor-pointer">Shopping Cart</button>
              </li>
            </ul>
          </div>

          {/* Useful links */}
          <div>
            <h3 className="text-gray-900 font-bold text-sm tracking-widest uppercase mb-4">Customer Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-gray-500 hover:text-red-600 transition cursor-pointer">Shipping Rates</span></li>
              <li><span className="text-gray-500 hover:text-red-600 transition cursor-pointer">Return Policy</span></li>
              <li><span className="text-gray-500 hover:text-red-600 transition cursor-pointer">Privacy Policy</span></li>
              <li><span className="text-gray-500 hover:text-red-600 transition cursor-pointer">Terms of Service</span></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="text-gray-900 font-bold text-sm tracking-widest uppercase mb-4">Store Contacts</h3>
            <ul className="space-y-3.5 text-sm text-gray-500">
              <li className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                <span>123 Fashion Boulevard, New York, NY 10001</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-red-600 shrink-0" />
                <span>+1 (800) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-red-600 shrink-0" />
                <span>support@redstore.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright info */}
        <div className="border-t border-gray-150 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
          <p>© 2026 Red Store E-Commerce. All Rights Reserved.</p>
          <div className="flex items-center space-x-4 font-medium">
            <span>Developed by <span className="font-extrabold text-red-600">TrivenAI</span></span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Shield className="w-3.5 h-3.5 text-green-600" />
              <span>Secure Payment Gateway</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
