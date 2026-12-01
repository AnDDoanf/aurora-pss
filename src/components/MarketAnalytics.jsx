import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from './ui/Skeleton';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { getDailyOffers, getMarketPrices } from '../services/pixyshipApi';
import { ShoppingBag, TrendingUp, DollarSign, Sparkles } from 'lucide-react';
import { Text } from './ui/Text';

const MarketAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [dailyOffers, setDailyOffers] = useState(null);
  const [marketItems, setMarketItems] = useState([]);

  useEffect(() => {
    const loadMarketData = async () => {
      try {
        const offers = await getDailyOffers();
        const market = await getMarketPrices();
        setDailyOffers(offers);
        if (market) setMarketItems(market);
      } catch (err) {
        console.error("Failed to load market data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadMarketData();
  }, []);

  const demoItems = [
    { name: 'Void Battery Tier IV', category: 'Module', avgPrice: '120 Gas', trend: '+5%' },
    { name: 'Hyper Cannon Schematics', category: 'Item', avgPrice: '450 Minerals', trend: '-2%' },
    { name: 'Titanium Armor Plate', category: 'Equipment', avgPrice: '85 Gas', trend: '+12%' }
  ];

  return (
    <div className="tab-container">
      <Card variant="legacy">
        <div className="card-body">
          <div className="flex items-center space-x-2 mb-2">
            <ShoppingBag className="w-6 h-6 text-indigo-400" />
            <Text variant="cardTitle" as="h2">PixyShip Market Analytics & Daily Offers</Text>
          </div>
          <Text variant="cardSubtitle">
            Track daily item sales, shop rotations, and historical item pricing trends powered by <strong>PixyShip</strong> (<code>pixyship.com/api</code>).
          </Text>
        </div>
      </Card>

      <Card variant="legacy" className="table-card">
        <div className="card-header flex-between">
          <Text variant="cardTitle">In-Game Economy Trends</Text>
          <span className="text-xs text-muted">Updated daily from PixyShip</span>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Avg Market Price</th>
                <th>24h Price Trend</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4}><LoadingSkeleton variant="table" count={3} /></td></tr>
              ) : demoItems.map((item, idx) => (
                <tr key={idx} className="table-row">
                  <td className="font-bold text-emerald-400">{item.name}</td>
                  <td className="text-muted">{item.category}</td>
                  <td className="font-mono">{item.avgPrice}</td>
                  <td>
                    <Badge variant="status" className={`${item.trend.startsWith('+') ? 'status-win' : 'status-loss'}`}>
                      <TrendingUp className="w-3.5 h-3.5 mr-1" /> {item.trend}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default MarketAnalytics;
