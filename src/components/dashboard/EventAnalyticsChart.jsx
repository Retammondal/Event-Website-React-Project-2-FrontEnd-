import React from 'react'
import { Area, AreaChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Sector, Tooltip, XAxis, YAxis } from "recharts";

function EventAnalyticsChart({ analytics }) {
    return (
        // Analytics Chart 
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Line Chart Container  */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-[#EBE8DF] p-6 shadow-subtle space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#F2EFE8]">
                    <div>
                        <h3 className="font-bold text-sm text-stone-900">Community Engagement & Footfall</h3>
                        <p className="text-xs text-stone-500">Attendee registrations across the last 6 months</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                        {analytics.growthLabel}
                    </span>
                </div>

                {/* Actual Chart Container  */}
                <div className="h-64 w-full flex flex-col justify-between pt-4">
                    <ResponsiveContainer>
                        <AreaChart data={analytics.attendanceTrend}>
                            <linearGradient id="attendeeGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#E65100" stopOpacity={0.22} />
                                <stop offset="75%" stopColor="#E65100" stopOpacity={0.05} />
                                <stop offset="100%" stopColor="#E65100" stopOpacity={0} />
                            </linearGradient>
                            <XAxis
                                axisLine={false}
                                tickLine={false}
                                dataKey={"month"}
                                tick={{ fontSize: 11, fill: "#888" }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 11, fill: "#888" }}
                            />
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                                stroke="#F2EFE8"
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#FFFFFF",
                                    borderRadius: "12px",
                                    border: "1px solid #EBE8DF",
                                    boxShadow: "0 8px 16px -4px rgba(0,0,0,0.06)",
                                    fontSize: "12px",
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="attendees"
                                stroke="#E65100"
                                strokeWidth={2.5}
                                fillOpacity={1}
                                fill="url(#attendeeGrad)"
                            />

                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
            {/* Pie Chart Container */}
            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-6 shadow-subtle space-y-4 flex flex-col justify-between">
                <div>
                    <h3 className="font-bold text-sm text-stone-900">Category Share</h3>
                    <p className="text-xs text-stone-500">Event distribution by discipline</p>
                </div>
                {/* Actual Pie Chart  */}
                {analytics.categoryDistribution === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-stone-400 py-10">
                        Create an event to see category share
                    </div>
                ) : (
                    <>
                        <div className="h-44 w-full flex items-center justify-center">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={analytics.categoryDistribution}
                                        dataKey={"value"}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius="60%"
                                        outerRadius="80%"
                                        shape={(props) => (
                                            <Sector
                                                {...props}
                                                fill={props.payload?.color || props.fill}
                                            />
                                        )}
                                    ></Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#FFFFFF",
                                            borderRadius: "10px",
                                            border: "1px solid #EBE8DF",
                                            fontSize: "11px",
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-[#F2EFE8]">
                            {analytics.categoryDistribution.map((data, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ backgroundColor: data.color }}
                                        />
                                        <span className="text-stone-700 truncate max-w-32.5">
                                            {data.name}
                                        </span>
                                    </div>
                                    <span className="font-semibold text-stone-900">
                                        {data.value}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </div>
        </div>
    )
}

export default EventAnalyticsChart