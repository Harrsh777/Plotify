"use client";

import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Users, UserPlus, Activity, MousePointerClick, Clock, Target } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LineChartWrapper, BarChartWrapper, HorizontalBarChartWrapper, PieChartWrapper } from './ChartWrappers';

// Seeded pseudo-random number generator
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }
}

// Get seed based on 3-hour intervals
const getTimeSeed = (): number => {
  const now = new Date();
  const hours = now.getHours();
  const threeHourBlock = Math.floor(hours / 3);
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  return dayOfYear * 8 + threeHourBlock;
};

// India states with proportions
const INDIA_STATES = [
  { name: 'Maharashtra', proportion: 0.21 },
  { name: 'Uttar Pradesh', proportion: 0.18 },
  { name: 'Delhi', proportion: 0.12 },
  { name: 'Karnataka', proportion: 0.10 },
  { name: 'Tamil Nadu', proportion: 0.09 },
  { name: 'Gujarat', proportion: 0.07 },
  { name: 'Rajasthan', proportion: 0.06 },
  { name: 'West Bengal', proportion: 0.05 },
  { name: 'Others', proportion: 0.04 },
];

const TRAFFIC_SOURCES = [
  { name: 'Organic Search', proportion: 0.45 },
  { name: 'Direct', proportion: 0.28 },
  { name: 'Referral', proportion: 0.15 },
  { name: 'Social', proportion: 0.08 },
  { name: 'Paid', proportion: 0.04 },
];

const DEVICE_TYPES = [
  { name: 'Mobile', value: 64, color: '#1a73e8' },
  { name: 'Desktop', value: 31, color: '#34a853' },
  { name: 'Tablet', value: 5, color: '#fbbc04' },
];

// Generate fake analytics data
const generateFakeAnalytics = (dateRange: number, locationFilter: string, deviceFilter: string) => {
  const seed = getTimeSeed();
  const rng = new SeededRandom(seed);
  
  const baseUsers = rng.nextInt(2800, 4200); // Reduced to be smaller
  const baseNewUsers = Math.floor(baseUsers * rng.nextFloat(0.35, 0.45));
  const baseEvents = baseUsers * rng.nextInt(8, 15);
  const baseBounceRate = rng.nextFloat(42, 58);
  const baseEngagement = rng.nextFloat(100, 200); // seconds
  const baseConversions = Math.floor(baseUsers * rng.nextFloat(0.02, 0.03));

  // Generate time series data
  const dates: string[] = [];
  const usersData: number[] = [];
  const today = new Date();
  
  for (let i = dateRange - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseValue = isWeekend ? baseUsers * 0.75 : baseUsers;
    const variation = rng.nextFloat(0.85, 1.15);
    usersData.push(Math.floor(baseValue * variation));
  }

  // Generate state-wise data
  const totalIndiaUsers = Math.floor(baseUsers * 0.92);
  const internationalUsers = baseUsers - totalIndiaUsers;
  
  const stateData = INDIA_STATES.map(state => {
    const users = Math.floor(totalIndiaUsers * state.proportion * rng.nextFloat(0.9, 1.1));
    return {
      name: state.name,
      users,
      percentage: ((users / totalIndiaUsers) * 100).toFixed(1),
    };
  }).sort((a, b) => b.users - a.users);

  // Add international
  stateData.push({
    name: 'International',
    users: internationalUsers,
    percentage: '8.0',
  });

  // Generate traffic source data
  const sourceData = TRAFFIC_SOURCES.map(source => {
    const users = Math.floor(baseUsers * source.proportion * rng.nextFloat(0.9, 1.1));
    return {
      name: source.name,
      users,
      percentage: ((users / baseUsers) * 100).toFixed(1),
    };
  });

  return {
    baseUsers,
    baseNewUsers,
    baseEvents,
    baseBounceRate,
    baseEngagement,
    baseConversions,
    dates,
    usersData,
    stateData,
    sourceData,
  };
};

// Real-time users generator - random between 1-100
const getLiveUsers = (): number => {
  return Math.floor(Math.random() * 100) + 1; // Random between 1-100
};

export default function AnalyticsPage() {
  const router = useRouter();
  const [dateRange, setDateRange] = useState<number>(30);
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [liveUsers, setLiveUsers] = useState<number>(Math.floor(Math.random() * 100) + 1);
  const [activePages] = useState<string[]>([
    '/home/123',
    '/home/456',
    '/home/789',
    '/',
    '/search?q=mumbai',
  ]);

  const [refreshKey, setRefreshKey] = useState(0);

  const analyticsData = useMemo(
    () => generateFakeAnalytics(dateRange, locationFilter, deviceFilter),
    [dateRange, locationFilter, deviceFilter, refreshKey]
  );

  // Refresh data every 3 hours (check every 3 hours)
  useEffect(() => {
    const getCurrentBlock = () => {
      const now = new Date();
      return Math.floor(now.getHours() / 3);
    };

    let currentBlock = getCurrentBlock();

    const checkAndRefresh = () => {
      const newBlock = getCurrentBlock();
      if (newBlock !== currentBlock) {
        currentBlock = newBlock;
        setRefreshKey(prev => prev + 1);
      }
    };

    // Check every 5 minutes to catch the 3-hour boundary
    const interval = setInterval(checkAndRefresh, 300000);
    return () => clearInterval(interval);
  }, []);

  // Update live users every 3 seconds - random between 1-100, move up or down
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers(prev => {
        // Randomly decide to move up or down
        const direction = Math.random() > 0.5 ? 1 : -1;
        // Random change between 1-10
        const change = Math.floor(Math.random() * 10) + 1;
        const newValue = prev + (direction * change);
        // Clamp between 1-100
        return Math.max(1, Math.min(100, newValue));
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const chartData = analyticsData.dates.map((date, index) => ({
    date,
    users: analyticsData.usersData[index],
  }));

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const kpiCards = [
    {
      title: 'Active Users',
      value: formatNumber(analyticsData.baseUsers),
      change: '+11.2%',
      trend: 'up',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'New Users',
      value: formatNumber(analyticsData.baseNewUsers),
      change: '+8.5%',
      trend: 'up',
      icon: UserPlus,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Event Count',
      value: formatNumber(analyticsData.baseEvents),
      change: '+15.3%',
      trend: 'up',
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Bounce Rate',
      value: analyticsData.baseBounceRate.toFixed(1) + '%',
      change: '-2.1%',
      trend: 'down',
      icon: MousePointerClick,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Avg Engagement Time',
      value: formatTime(analyticsData.baseEngagement),
      change: '+5.4%',
      trend: 'up',
      icon: Clock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Conversions',
      value: formatNumber(analyticsData.baseConversions),
      change: '+3.2%',
      trend: 'up',
      icon: Target,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Reports snapshot</h1>
              <p className="text-sm text-gray-600 mt-1">Analytics overview and insights</p>
            </div>
            <button
              onClick={() => router.push('/mainadmin')}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back to Admin
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Date Range:</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(Number(e.target.value))}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Location:</label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All India</option>
                {INDIA_STATES.map((state) => (
                  <option key={state.name} value={state.name.toLowerCase()}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Device:</label>
              <select
                value={deviceFilter}
                onChange={(e) => setDeviceFilter(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                <option value="mobile">Mobile</option>
                <option value="desktop">Desktop</option>
              </select>
            </div>
          </div>
        </div>

        {/* Real-Time Users Card */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping opacity-75"></div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Active users right now</h3>
                <p className="text-3xl font-bold text-gray-900 mt-1">{liveUsers}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-2">Top active pages</p>
              <div className="space-y-1">
                {activePages.slice(0, 3).map((page, idx) => (
                  <p key={idx} className="text-xs text-gray-500 font-mono">
                    {page}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {kpiCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div key={index} className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`${card.bgColor} p-2 rounded-lg`}>
                    <Icon className={`${card.color} w-5 h-5`} />
                  </div>
                  {card.trend === 'up' ? (
                    <div className="flex items-center text-green-600 text-sm font-medium">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {card.change}
                    </div>
                  ) : (
                    <div className="flex items-center text-red-600 text-sm font-medium">
                      <TrendingDown className="w-4 h-4 mr-1" />
                      {card.change}
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">{card.title}</h3>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-500 mt-1">last {dateRange} days</p>
              </div>
            );
          })}
        </div>

        {/* Main Chart - Users Over Time */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Users over time</h3>
          <LineChartWrapper data={chartData} />
        </div>

        {/* Location and Device Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Location Table */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Location (India States)</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600 uppercase">State</th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-gray-600 uppercase">Users</th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-gray-600 uppercase">%</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.stateData.map((state, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-3 text-sm text-gray-900">{state.name}</td>
                      <td className="py-3 px-3 text-sm text-gray-900 text-right font-medium">
                        {formatNumber(state.users)}
                      </td>
                      <td className="py-3 px-3 text-sm text-gray-600 text-right">{state.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4">
              <BarChartWrapper data={analyticsData.stateData.slice(0, 5)} height={200} />
            </div>
          </div>

          {/* Device Category */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Device Category</h3>
            <PieChartWrapper data={DEVICE_TYPES} height={300} />
            <div className="mt-4 space-y-2">
              {DEVICE_TYPES.map((device, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: device.color }}
                    ></div>
                    <span className="text-sm text-gray-700">{device.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{device.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Traffic Acquisition */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Acquisition</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600 uppercase">Source</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-gray-600 uppercase">Users</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-gray-600 uppercase">%</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.sourceData.map((source, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-3 text-sm text-gray-900">{source.name}</td>
                    <td className="py-3 px-3 text-sm text-gray-900 text-right font-medium">
                      {formatNumber(source.users)}
                    </td>
                    <td className="py-3 px-3 text-sm text-gray-600 text-right">{source.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <HorizontalBarChartWrapper data={analyticsData.sourceData} height={200} />
          </div>
        </div>
      </div>
    </div>
  );
}

