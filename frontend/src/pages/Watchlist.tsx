import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { Trash2, Plus, TrendingUp, TrendingDown } from 'lucide-react'

interface WatchlistItem {
  id: number
  symbol: string
  added_at: string
}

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

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [quotes, setQuotes] = useState<StockQuote[]>([])
  const [newSymbol, setNewSymbol] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchWatchlist()
  }, [])

  useEffect(() => {
    if (watchlist.length > 0) {
      fetchQuotes()
    }
  }, [watchlist])

  const fetchWatchlist = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/watchlist`)
      setWatchlist(response.data)
    } catch (error) {
      console.error('Failed to fetch watchlist:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchQuotes = async () => {
    try {
      const symbols = watchlist.map(item => item.symbol)
      const response = await axios.post(`${API_URL}/api/stocks/quotes`, { symbols })
      setQuotes(response.data)
    } catch (error) {
      console.error('Failed to fetch quotes:', error)
    }
  }

  const addToWatchlist = async () => {
    if (!newSymbol.trim()) return

    setAdding(true)
    try {
      await axios.post(`${API_URL}/api/watchlist`, { symbol: newSymbol.toUpperCase() })
      setNewSymbol('')
      fetchWatchlist()
    } catch (error: any) {
      console.error('Failed to add to watchlist:', error)
      alert(error.response?.data?.detail || 'Failed to add symbol')
    } finally {
      setAdding(false)
    }
  }

  const removeFromWatchlist = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/api/watchlist/${id}`)
      fetchWatchlist()
    } catch (error) {
      console.error('Failed to remove from watchlist:', error)
    }
  }

  const getQuoteForSymbol = (symbol: string) => {
    return quotes.find(quote => quote.symbol === symbol)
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
        <div className="text-lg">Loading watchlist...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Watchlist</h1>
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Enter symbol (e.g., AAPL)"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
            className="w-48"
          />
          <Button onClick={addToWatchlist} disabled={adding}>
            <Plus className="mr-2 h-4 w-4" />
            {adding ? 'Adding...' : 'Add'}
          </Button>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Your watchlist is empty</h3>
              <p className="text-muted-foreground mb-4">
                Add stocks to your watchlist to track their performance
              </p>
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Enter symbol (e.g., AAPL)"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
                  className="w-48"
                />
                <Button onClick={addToWatchlist} disabled={adding}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Stock
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {watchlist.map((item) => {
            const quote = getQuoteForSymbol(item.symbol)
            return (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="flex items-center justify-between p-6">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="text-lg font-semibold">{item.symbol}</h3>
                      <p className="text-sm text-muted-foreground">
                        Added {new Date(item.added_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {quote ? (
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {formatPrice(quote.price)}
                        </div>
                        <div className={`flex items-center text-sm ${
                          quote.change >= 0 ? 'text-green-500' : 'text-red-500'
                        }`}>
                          {quote.change >= 0 ? (
                            <TrendingUp className="mr-1 h-3 w-3" />
                          ) : (
                            <TrendingDown className="mr-1 h-3 w-3" />
                          )}
                          {formatPrice(quote.change)} ({formatPercent(quote.change_percent)})
                        </div>
                      </div>

                      <div className="text-right text-sm text-muted-foreground">
                        <div>Vol: {quote.volume.toLocaleString()}</div>
                        <div>H: {formatPrice(quote.high)}</div>
                        <div>L: {formatPrice(quote.low)}</div>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromWatchlist(item.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-4">
                      <Badge variant="secondary">Loading...</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromWatchlist(item.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
