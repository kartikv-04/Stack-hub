"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ExternalLink, TrendingDown, TrendingUp, Calendar, Loader2 } from "lucide-react"
import { PriceChart } from "@/components/price-chart"
import { apiClient } from "@/lib/api"
import type { Product } from "@/types"
import Image from "next/image"

export default function ProductDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const [product, setProduct] = useState<Product | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        if (params.id) {
            loadProduct(params.id as string)
        }
    }, [params.id])

    const loadProduct = async (id: string) => {
        try {
            setIsLoading(true)
            const response = await apiClient.getProductById(id)
            if (response.success && response.data) {
                setProduct(response.data)
            } else {
                setError("Failed to load product details")
            }
        } catch (err) {
            setError("Network error while fetching product")
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <div className="text-center text-destructive">{error || "Product not found"}</div>
            </div>
        )
    }

    const currentPrice = product.productPrice
    const priceHistory = product.productPriceHistory || []
    const lowestPrice = Math.min(...priceHistory.map((p) => p.price))
    const highestPrice = Math.max(...priceHistory.map((p) => p.price))

    const chartData = priceHistory.map((entry) => ({
        date: new Date(entry.date).toISOString(), // PriceChart expects string date
        price: entry.price,
    }))

    const toINR = (val: number) =>
        new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val)

    return (
        <div className="min-h-screen bg-background pb-12">
            <div className="container mx-auto px-4 py-8">
                <Button variant="ghost" onClick={() => router.back()} className="mb-6">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Image & Key Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="overflow-hidden">
                            <div className="relative aspect-square w-full bg-white p-4">
                                <Image
                                    src={product.productImg}
                                    alt={product.productName}
                                    fill
                                    className="object-contain"
                                />
                            </div>
                            <CardContent className="p-6">
                                <h1 className="text-xl font-bold mb-2 line-clamp-3">{product.productName}</h1>
                                <div className="flex items-center justify-between mb-4">
                                    <Badge variant="outline" className="capitalize">
                                        {product.productPlatform}
                                    </Badge>
                                    <Badge variant={product.productIsavailable ? "secondary" : "destructive"}>
                                        {product.productIsavailable || "Unknown Status"}
                                    </Badge>
                                </div>

                                <div className="flex items-baseline gap-2 mb-6">
                                    <span className="text-3xl font-bold text-primary">{toINR(currentPrice)}</span>
                                    {product.productDiscount && (
                                        <span className="text-sm text-muted-foreground line-through">{product.productDiscount}</span>
                                    )}
                                </div>

                                <Button className="w-full" onClick={() => window.open(product.productUrl, "_blank")}>
                                    <ExternalLink className="mr-2 h-4 w-4" /> View on {product.productPlatform}
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Price Statistics</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Lowest Price</span>
                                    <span className="font-semibold text-green-600">{toINR(lowestPrice)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Highest Price</span>
                                    <span className="font-semibold text-red-600">{toINR(highestPrice)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Current Price</span>
                                    <span className="font-semibold">{toINR(currentPrice)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Chart & History */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Price History</CardTitle>
                                <CardDescription>Visualizing price changes over time</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[400px] w-full">
                                    <PriceChart data={chartData} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>History Log</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {priceHistory.slice().reverse().map((entry, index) => (
                                        <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                <span>{new Date(entry.date).toLocaleDateString()}</span>
                                            </div>
                                            <span className="font-medium">{toINR(entry.price)}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
