# TradingView India Clone

A full-featured, scalable, and real-time clone of TradingView India with advanced charting, multi-source data ingestion, and AI-powered analysis and recommendations.

## Features

### Frontend (React + TypeScript)
- **Dashboard**: Real-time market overview with portfolio stats and quick actions
- **Advanced Charting**: Candlestick, line, and OHLC charts with multiple timeframes
- **Stock Search**: Real-time stock data with comprehensive market information
- **Watchlist Management**: Personal stock tracking and monitoring
- **AI Analysis**: AI-powered market insights and recommendations
- **Responsive Design**: Mobile-friendly interface matching TradingView India

### Backend (FastAPI + Python)
- **Multi-Source Data Integration**: 
  - Primary: Alpaca API for real-time market data
  - Fallback: yFinance and Google Finance for redundancy
- **PostgreSQL Database**: User profiles, watchlists, saved chart setups, and preferences
- **JWT Authentication**: Secure user authentication and session management
- **AI Integration**: OpenAI-powered market analysis and insights
- **Real-time APIs**: WebSocket support for live data updates

### AI-Powered Features
- **Customizable Analysis**: Technical, sentiment, and trend prediction
- **Smart Insights**: Pattern recognition with explanations
- **Market Chat Assistant**: AI-powered market queries and guidance
- **Predictive Analytics**: Advanced forecasting for selected stocks
- **News Sentiment**: Real-time news analysis and market impact

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development and building
- Tailwind CSS for styling
- Shadcn/ui for component library
- React Router for navigation
- Axios for API communication

### Backend
- FastAPI for high-performance API
- SQLAlchemy with async PostgreSQL
- Poetry for dependency management
- JWT for authentication
- OpenAI API integration
- Alpaca API for market data

## Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- Python 3.12+ and Poetry
- PostgreSQL database

### Environment Setup

1. Copy environment files:
```bash
cp .env.example backend/.env
cp .env.example frontend/.env
```

2. Update `backend/.env` with your credentials:
```env
DATABASE_URL=your_postgresql_connection_string
ALPACA_API_KEY=your_alpaca_api_key
OPENAI_API_KEY=your_openai_api_key
SECRET_KEY=your_secret_key
```

3. Update `frontend/.env`:
```env
VITE_API_URL=http://localhost:8000
```

### Backend Setup

```bash
cd backend
poetry install
poetry run fastapi dev app/main.py
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
pnpm install
pnpm dev
```

The frontend will be available at `http://localhost:5173`

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## Key Features Implemented

### Data Integration
- **Primary Source**: Alpaca API for real-time market data
- **Fallback Logic**: Automatic switching to yFinance/Google Finance on failures
- **Rate Limiting**: Smart handling of API rate limits
- **Data Caching**: Efficient caching for improved performance

### User Management
- **Registration/Login**: Secure user authentication
- **Profile Management**: User preferences and settings
- **Watchlist Persistence**: Save and sync watchlists across devices
- **Chart Configurations**: Save custom chart setups

### AI Integration
- **Market Analysis**: Technical and fundamental analysis
- **Sentiment Analysis**: News-based market sentiment
- **Pattern Recognition**: Automated chart pattern detection
- **Predictive Insights**: AI-powered market forecasting
- **Customizable Features**: User-controlled AI integration options

### Real-time Features
- **Live Data Updates**: Real-time stock price updates
- **WebSocket Support**: Efficient real-time communication
- **Multi-timeframe Charts**: 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M
- **Interactive Charts**: Drawing tools and technical indicators

## Architecture

### Database Schema
- **Users**: Authentication and profile data
- **Watchlists**: User stock tracking
- **Chart Configurations**: Saved chart setups
- **AI Preferences**: User AI feature settings
- **Market Data Cache**: Optimized data storage

### Security
- **JWT Authentication**: Secure token-based auth
- **Environment Variables**: Secure credential management
- **Input Validation**: Comprehensive data validation
- **Rate Limiting**: API abuse prevention

## Development

### Running Tests
```bash
# Backend tests
cd backend
poetry run pytest

# Frontend tests
cd frontend
pnpm test
```

### Code Quality
```bash
# Backend linting
cd backend
poetry run black .
poetry run isort .

# Frontend linting
cd frontend
pnpm lint
```

## Deployment

The application is designed for easy deployment with:
- Docker support for containerization
- Environment-based configuration
- Production-ready security settings
- Scalable architecture

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## License

This project is licensed under the MIT License.
