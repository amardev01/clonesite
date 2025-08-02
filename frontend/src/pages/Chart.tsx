import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, CandlestickChart } from 'recharts'

interface StockData {
  timestamp: string
  open_price: number
  high_price: number
  low_price: number
  close_price: number
  volume: number
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Chart() {
  const { symbol: urlSymbol } = useParams()
  const [symbol, setSymbol] = useState(urlSymbol || 'AAPL')
  const [timeframe, setTimeframe] = useState('1d')
  const [chartType, setChartType] = useState('line')
  const [data, setData] = useState<StockData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChartData()
  }, [symbol, timeframe])

  const fetchChartData = async () => {
    setLoading(true)
    try {
      const response = await axios.get(
        `${API_URL}/api/stocks/${symbol}/historical?timeframe=${timeframe}&limit=100`
      )
      setData(response.data)
    } catch (error) {
      console.error('Failed to fetch chart data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatChartData = (data: StockData[]) => {
    return data.map(item => ({
      timestamp: new Date(item.timestamp).toLocaleDateString(),
      price: item.close_price,
      open: item.open_price,
      high: item.high_price,
      low: item.low_price,
      close: item.close_price,
      volume: item.volume
    }))
  }

  const chartData = formatChartData(data)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Chart Analysis</h1>
        <div className="flex items-center space-x-4">
          <Select value={symbol} onValueChange={setSymbol}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AAPL">AAPL</SelectItem>
              <SelectItem value="GOOGL">GOOGL</SelectItem>
              <SelectItem value="MSFT">MSFT</SelectItem>
              <SelectItem value="TSLA">TSLA</SelectItem>
              <SelectItem value="AMZN">AMZN</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">1m</SelectItem>
              <SelectItem value="5m">5m</SelectItem>
              <SelectItem value="15m">15m</SelectItem>
              <SelectItem value="1h">1h</SelectItem>
              <SelectItem value="1d">1d</SelectItem>
              <SelectItem value="1w">1w</SelectItem>
            </SelectContent>
          </Select>

          <Select value={chartType} onValueChange={setChartType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="line">Line</SelectItem>
              <SelectItem value="candlestick">Candlestick</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{symbol} - {timeframe} Chart</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-lg">Loading chart data...</div>
            </div>
          ) : (
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="timestamp" />
                  <YAxis domain={['dataMin - 5', 'dataMax + 5']} />
                  <Tooltip 
                    formatter={(value: number) => [
                      new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD'
                      }).format(value),
                      'Price'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#2563eb" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Technical Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>RSI (14):</span>
                <span>65.4</span>
              </div>
              <div className="flex justify-between">
                <span>MACD:</span>
                <span className="text-green-500">+2.1</span>
              </div>
              <div className="flex justify-between">
                <span>SMA (20):</span>
                <span>$145.67</span>
              </div>
              <div className="flex justify-between">
                <span>EMA (12):</span>
                <span>$147.23</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Support & Resistance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Resistance 1:</span>
                <span className="text-red-500">$152.00</span>
              </div>
              <div className="flex justify-between">
                <span>Resistance 2:</span>
                <span className="text-red-500">$155.50</span>
              </div>
              <div className="flex justify-between">
                <span>Support 1:</span>
                <span className="text-green-500">$142.00</span>
              </div>
              <div className="flex justify-between">
                <span>Support 2:</span>
                <span className="text-green-500">$138.75</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Volume Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Avg Volume (10d):</span>
                <span>45.2M</span>
              </div>
              <div className="flex justify-between">
                <span>Today's Volume:</span>
                <span className="text-blue-500">52.1M</span>
              </div>
              <div className="flex justify-between">
                <span>Volume Ratio:</span>
                <span>1.15x</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
