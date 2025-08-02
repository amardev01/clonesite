import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'
import { Badge } from '../components/ui/badge'
import { Brain, MessageSquare, TrendingUp, BarChart3, Lightbulb } from 'lucide-react'

interface AIAnalysis {
  symbol: string
  analysis_type: string
  insights: string
  confidence_score: number
  recommendations: string[]
  timestamp: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function AIAnalysis() {
  const [symbol, setSymbol] = useState('AAPL')
  const [analysisType, setAnalysisType] = useState('technical')
  const [customPrompt, setCustomPrompt] = useState('')
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [chatMessage, setChatMessage] = useState('')
  const [chatResponse, setChatResponse] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const analysisTypes = [
    { value: 'technical', label: 'Technical Analysis', icon: BarChart3 },
    { value: 'sentiment', label: 'Sentiment Analysis', icon: MessageSquare },
    { value: 'fundamental', label: 'Fundamental Analysis', icon: TrendingUp },
    { value: 'prediction', label: 'Price Prediction', icon: Lightbulb },
  ]

  const runAnalysis = async () => {
    if (!symbol.trim()) return

    setLoading(true)
    try {
      const payload: any = {
        symbol: symbol.toUpperCase(),
        analysis_type: analysisType,
        timeframe: '1d'
      }

      if (customPrompt.trim()) {
        payload.custom_prompt = customPrompt
      }

      const response = await axios.post(`${API_URL}/api/ai/analyze`, payload)
      setAnalysis(response.data)
    } catch (error: any) {
      console.error('Failed to run AI analysis:', error)
      alert(error.response?.data?.detail || 'Failed to run analysis')
    } finally {
      setLoading(false)
    }
  }

  const chatWithAI = async () => {
    if (!chatMessage.trim()) return

    setChatLoading(true)
    try {
      const response = await axios.post(`${API_URL}/api/ai/chat`, {
        message: chatMessage
      })
      setChatResponse(response.data.response)
      setChatMessage('')
    } catch (error: any) {
      console.error('Failed to chat with AI:', error)
      setChatResponse('Sorry, I encountered an error. Please try again.')
    } finally {
      setChatLoading(false)
    }
  }

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500'
    if (score >= 0.6) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const getConfidenceLabel = (score: number) => {
    if (score >= 0.8) return 'High'
    if (score >= 0.6) return 'Medium'
    return 'Low'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">AI-Powered Analysis</h1>
        <Badge variant="secondary" className="flex items-center">
          <Brain className="mr-1 h-3 w-3" />
          Powered by OpenAI
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Analysis Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Stock Analysis
            </CardTitle>
            <CardDescription>
              Get AI-powered insights on any stock with customizable analysis types
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="symbol">Stock Symbol</Label>
                <Input
                  id="symbol"
                  placeholder="e.g., AAPL"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="analysis-type">Analysis Type</Label>
                <Select value={analysisType} onValueChange={setAnalysisType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {analysisTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center">
                          <type.icon className="mr-2 h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-prompt">Custom Prompt (Optional)</Label>
              <Textarea
                id="custom-prompt"
                placeholder="Enter a custom prompt to guide the AI analysis..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
              />
            </div>

            <Button onClick={runAnalysis} disabled={loading} className="w-full">
              <Brain className="mr-2 h-4 w-4" />
              {loading ? 'Analyzing...' : 'Run Analysis'}
            </Button>
          </CardContent>
        </Card>

        {/* Chat Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="mr-2 h-5 w-5" />
              AI Chat Assistant
            </CardTitle>
            <CardDescription>
              Ask questions about markets, trading strategies, and get expert insights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chat-message">Your Question</Label>
              <Textarea
                id="chat-message"
                placeholder="Ask me anything about trading, markets, or specific stocks..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                rows={4}
              />
            </div>

            <Button onClick={chatWithAI} disabled={chatLoading} className="w-full">
              <MessageSquare className="mr-2 h-4 w-4" />
              {chatLoading ? 'Thinking...' : 'Ask AI'}
            </Button>

            {chatResponse && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">AI Response:</h4>
                <p className="text-sm whitespace-pre-wrap">{chatResponse}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Analysis Results */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Analysis Results for {analysis.symbol}</span>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  {analysisTypes.find(t => t.value === analysis.analysis_type)?.label}
                </Badge>
                <Badge 
                  className={`text-white ${getConfidenceColor(analysis.confidence_score)}`}
                >
                  {getConfidenceLabel(analysis.confidence_score)} Confidence
                </Badge>
              </div>
            </CardTitle>
            <CardDescription>
              Generated on {new Date(analysis.timestamp).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold mb-2">AI Insights:</h4>
              <div className="p-4 bg-muted rounded-lg">
                <p className="whitespace-pre-wrap">{analysis.insights}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Recommendations:</h4>
              <ul className="space-y-2">
                {analysis.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start">
                    <Lightbulb className="mr-2 h-4 w-4 mt-0.5 text-yellow-500" />
                    <span className="text-sm">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <div className="text-sm text-muted-foreground">
                Confidence Score: {(analysis.confidence_score * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">
                Analysis Type: {analysisTypes.find(t => t.value === analysis.analysis_type)?.label}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Features Info */}
      <Card>
        <CardHeader>
          <CardTitle>AI Features & Customization</CardTitle>
          <CardDescription>
            Customize how AI integrates with your trading experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Available Analysis Types:</h4>
              <ul className="space-y-2 text-sm">
                <li>• <strong>Technical Analysis:</strong> Chart patterns, indicators, and price action</li>
                <li>• <strong>Sentiment Analysis:</strong> Market sentiment and news impact</li>
                <li>• <strong>Fundamental Analysis:</strong> Company financials and growth prospects</li>
                <li>• <strong>Price Prediction:</strong> AI-powered price forecasts and trends</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">AI Integration Options:</h4>
              <ul className="space-y-2 text-sm">
                <li>• Real-time analysis on chart pages</li>
                <li>• Automated alerts based on AI insights</li>
                <li>• Custom prompts for specific analysis needs</li>
                <li>• Chat assistant for trading questions</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
