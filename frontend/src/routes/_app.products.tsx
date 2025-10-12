import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart } from 'lucide-react'

export const Route = createFileRoute('/_app/products')({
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Products</h1>
        <p className="text-muted-foreground">Browse our collection of amazing products</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <Badge variant="secondary">{product.category}</Badge>
                  {product.inStock ? (
                    <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                      In Stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Out of Stock</Badge>
                  )}
                </div>
                <CardTitle>{product.name}</CardTitle>
                <CardDescription>
                  High-quality {product.category.toLowerCase()} product
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-3xl font-bold">${product.price.toFixed(2)}</p>
              </CardContent>
              <CardFooter>
                <Button
                  disabled={!product.inStock}
                  className="w-full"
                  variant={product.inStock ? 'default' : 'secondary'}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {product.inStock ? 'Add to Cart' : 'Unavailable'}
                </Button>
              </CardFooter>
            </Card>
          ))}
      </div>
    </div>
  )
}
