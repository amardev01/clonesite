import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { TrendingUp, TrendingDown, BarChart3, Plus } from 'lucide-react'

interface StockQuote {
  symbol: string
  price: number
  change: number
  change_percent: number
  volume: number
  high: number
  low: number
  open: number
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Dashboard() {
  const [quotes, setQuotes] = useState<StockQuote[]>([])
  const [loading, setLoading] = useState(true)
  const [watchlist, setWatchlist] = useState<string[]>([])

  useEffect(() => {
    fetchMarketData()
    fetchWatchlist()
  }, [])

  const fetchMarketData = async () => {
    try {
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN']
      const response = await axios.post(`${API_URL}/api/stocks/quotes`, { symbols })
      setQuotes(response.data)
    } catch (error) {
      console.error('Failed to fetch market data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchWatchlist = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/watchlist`)
      setWatchlist(response.data.map((item: any) => item.symbol))
    } catch (error) {
      console.error('Failed to fetch watchlist:', error)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading market data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Market Dashboard</h1>
        <Link to="/chart">
          <Button>
            <BarChart3 className="mr-2 h-4 w-4" />
            Open Chart
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quotes.map((quote) => (
          <Card key={quote.symbol} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {quote.symbol}
              </CardTitle>
              <div className="flex items-center space-x-1">
                {quote.change >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPrice(quote.price)}
              </div>
              <div className={`text-xs ${
                quote.change >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {formatPrice(quote.change)} ({formatPercent(quote.change_percent)})
              </div>
              <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Open:</span>
                  <span>{formatPrice(quote.open)}</span>
                </div>
                <div className="flex justify-between">
                  <span>High:</span>
                  <span>{formatPrice(quote.high)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Low:</span>
                  <span>{formatPrice(quote.low)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Volume:</span>
                  <span>{quote.volume.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-4 flex space-x-2">
                <Link to={`/chart/${quote.symbol}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    Chart
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                  }}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
          <CardDescription>
            Real-time market data and insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Market data is updated in real-time. Click on any stock to view detailed charts and analysis.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
