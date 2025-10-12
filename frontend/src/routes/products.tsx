import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/products')({
  component: ProductsComponent,
})

interface Product {
  id: number
  name: string
  price: number
  category: string
  inStock: boolean
}

function ProductsComponent() {
  const [products] = useState<Product[]>([
    { id: 1, name: 'Premium Headphones', price: 299.99, category: 'Audio', inStock: true },
    { id: 2, name: 'Wireless Keyboard', price: 129.99, category: 'Accessories', inStock: true },
    { id: 3, name: 'USB-C Hub', price: 79.99, category: 'Accessories', inStock: false },
    { id: 4, name: 'Mechanical Mouse', price: 89.99, category: 'Accessories', inStock: true },
    { id: 5, name: 'Studio Microphone', price: 199.99, category: 'Audio', inStock: true },
    { id: 6, name: 'Webcam 4K', price: 159.99, category: 'Video', inStock: false },
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2 text-green-300">Products</h1>
          <p className="text-gray-400">Browse our collection of amazing products</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 shadow-2xl border border-green-500/20 hover:border-green-500/50 transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-xs font-semibold text-green-400 bg-green-400/10 px-2 py-1 rounded">
                  {product.category}
                </span>
                {product.inStock ? (
                  <span className="text-xs font-semibold text-green-400 bg-green-400/10 px-2 py-1 rounded flex items-center gap-1">
                    <span className="h-2 w-2 bg-green-400 rounded-full"></span>
                    In Stock
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-red-400 bg-red-400/10 px-2 py-1 rounded">
                    Out of Stock
                  </span>
                )}
              </div>

              <h3 className="text-xl font-bold mb-2 text-white">{product.name}</h3>

              <div className="flex items-baseline justify-between mt-4">
                <p className="text-3xl font-bold text-green-300">${product.price}</p>
                <button
                  disabled={!product.inStock}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    product.inStock
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {product.inStock ? 'Add to Cart' : 'Unavailable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
