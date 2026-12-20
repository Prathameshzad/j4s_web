'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';
import { IconTile } from '@/component/ui/CustomUI';

const TICK = { fill: '#717171', fontSize: 12, fontWeight: 500 };

const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-line-strong p-3 rounded-xl shadow-lg">
            <p className="text-xs font-medium text-muted-ink mb-1">{label}</p>
            <p className="text-lg font-bold text-ink">
                {payload[0].value}% <span className="text-xs text-muted-ink font-medium">attendance</span>
            </p>
        </div>
    );
};

/** Attendance over time. `data` is [{ date, value }] with value in percent, only for periods with records. */
const DashboardCharts = ({ data = [], title, description }) => (
    <div className="p-5 lg:p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-line">
            <IconTile icon={Activity} accent="orange" size="md" />
            <div>
                <h3 className="text-base font-bold text-ink">{title}</h3>
                <p className="text-sm text-muted-ink mt-0.5">{description}</p>
            </div>
        </div>
        {data.length === 0 ? (
            /* Plain text (no owl): another part of the dashboard may already show Dishu */
            <p className="rounded-xl bg-surface-alt px-4 py-12 text-center text-sm text-muted-ink">
                No attendance has been marked recently. The chart will appear once it is.
            </p>
        ) : (
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <defs>
                            <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#E8702A" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#E8702A" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={TICK} tickMargin={10} minTickGap={16} />
                        <YAxis axisLine={false} tickLine={false} tick={TICK} domain={[0, 100]} unit="%" />
                        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#E8702A', strokeWidth: 1, strokeDasharray: '4 4' }} />
                        {/* Dots, so a single day or week is still visible */}
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#E8702A"
                            strokeWidth={3}
                            fill="url(#attendanceFill)"
                            dot={{ r: 4, stroke: '#E8702A', strokeWidth: 2, fill: '#fff', fillOpacity: 1 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        )}
    </div>
);

export default DashboardCharts;
