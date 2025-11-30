"use client";

import Link from "next/link";

export default function Home() {
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 font-sans">
      <main className="flex w-full max-w-5xl flex-col items-center justify-center gap-12 px-8 py-16">
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <h1 className="text-6xl font-bold tracking-tight text-gray-900">
            The Grace <span className="text-pink-600">Collection</span>
          </h1>
          <p className="text-2xl font-light text-gray-700 max-w-2xl mx-auto">
            Elegant Women&apos;s Fashion & Accessories
          </p>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover our curated collection of sophisticated dresses, timeless pieces, and elegant accessories. 
            From casual chic to formal elegance, find the perfect dress that celebrates your unique style and grace.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-3">👗</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Premium Quality</h3>
            <p className="text-gray-600">Carefully selected fabrics and attention to detail in every piece</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-3">✨</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Latest Trends</h3>
            <p className="text-gray-600">Stay fashion-forward with our constantly updated collections</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-4xl mb-3">💝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Perfect Fit</h3>
            <p className="text-gray-600">Multiple sizes and customization options available</p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 mt-8">
          <Link href="/client/products">
            <button className="flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 min-w-[200px]">
              <span className="text-2xl">🛍️</span>
              Shop Now
            </button>
          </Link>
          <Link href="/admin/product">
            <button className="flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-full shadow-lg hover:shadow-xl hover:scale-105 hover:border-purple-400 transition-all duration-200 min-w-[200px]">
              <span className="text-2xl">⚙️</span>
              Admin Panel
            </button>
          </Link>
        </div>

        {/* Footer Info */}
        <div className="text-center mt-12 space-y-2">
          <p className="text-sm text-gray-500">
            Free shipping on orders over $100 | Easy returns within 30 days
          </p>
          <p className="text-xs text-gray-400">
            © 2025 The Grace Collection. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
