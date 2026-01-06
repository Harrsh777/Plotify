"use client";

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import chart components to reduce initial bundle size
export const LineChartWrapper = dynamic(
  () => import('recharts').then((mod) => {
    const { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } = mod;
    const ChartComponent: React.FC<{ data: any[] }> = ({ data }) => (
      <ResponsiveContainer width="100%" height={350}>
        {/* @ts-expect-error - Recharts type compatibility issue */}
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
          />
          <Line
            type="monotone"
            dataKey="users"
            stroke="#1a73e8"
            strokeWidth={2}
            dot={{ fill: '#1a73e8', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
    ChartComponent.displayName = 'LineChartWrapper';
    return ChartComponent;
  }),
  { ssr: false, loading: () => <div className="h-[350px] flex items-center justify-center text-gray-500 text-sm">Loading chart...</div> }
);

export const BarChartWrapper = dynamic(
  () => import('recharts').then((mod) => {
    const { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } = mod;
    const ChartComponent: React.FC<{ data: any[]; height?: number }> = ({ data, height = 200 }) => (
      <ResponsiveContainer width="100%" height={height}>
        {/* @ts-expect-error - Recharts type compatibility issue */}
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" stroke="#6b7280" fontSize={10} angle={-45} textAnchor="end" height={80} />
          <YAxis stroke="#6b7280" fontSize={10} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
          />
          <Bar dataKey="users" fill="#1a73e8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
    ChartComponent.displayName = 'BarChartWrapper';
    return ChartComponent;
  }),
  { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">Loading chart...</div> }
);

export const HorizontalBarChartWrapper = dynamic(
  () => import('recharts').then((mod) => {
    const { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } = mod;
    const ChartComponent: React.FC<{ data: any[]; height?: number }> = ({ data, height = 200 }) => (
      <ResponsiveContainer width="100%" height={height}>
        {/* @ts-expect-error - Recharts type compatibility issue */}
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" stroke="#6b7280" fontSize={10} />
          <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={10} width={100} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
          />
          <Bar dataKey="users" fill="#1a73e8" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
    ChartComponent.displayName = 'HorizontalBarChartWrapper';
    return ChartComponent;
  }),
  { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">Loading chart...</div> }
);

export const PieChartWrapper = dynamic(
  () => import('recharts').then((mod) => {
    const { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } = mod;
    const ChartComponent: React.FC<{ data: any[]; height?: number }> = ({ data, height = 300 }) => (
      <ResponsiveContainer width="100%" height={height}>
        {/* @ts-expect-error - Recharts type compatibility issue */}
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry: any, index: number) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    );
    ChartComponent.displayName = 'PieChartWrapper';
    return ChartComponent;
  }),
  { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">Loading chart...</div> }
);

