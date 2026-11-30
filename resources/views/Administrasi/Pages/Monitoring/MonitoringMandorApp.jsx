import React, { useState, useEffect, useMemo } from 'react';
import {
    BarChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ComposedChart
} from 'recharts';
import {
    HardHat,
    Users,
    UserCheck,
    UserX,
    TrendingUp,
    MapPin,
    GraduationCap,
    Filter,
    RefreshCw,
    Building2,
    Layers,
    Award
} from 'lucide-react';
import ExcelFilterDropdown from './Components/ExcelFilterDropdown.jsx';

const TABS = [
    { id: 'pt', label: 'Exist Vs Resign : PT', icon: Building2 },
    { id: 'angkatan', label: 'Exist Vs Resign : Angkatan', icon: Layers },
    { id: 'pendidikan', label: 'Exist Vs Resign : Pendidikan', icon: GraduationCap },
    { id: 'daerah', label: 'Exist Vs Resign : Asal Daerah', icon: MapPin },
    { id: 'usia', label: 'Demografi Usia', icon: Users },
];

export default function MonitoringMandorApp() {
    const [activeTab, setActiveTab] = useState('pt');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    // Filter states
    const [selectedYears, setSelectedYears] = useState([]);
    const [eduFilterLevel, setEduFilterLevel] = useState('D1/D4'); // for tab 3 chart

    // Fetch analytical data from backend based on global selected years
    const fetchData = async (yearsToFetch = null) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (yearsToFetch && yearsToFetch.length > 0) {
                params.append('years', yearsToFetch.join(','));
            }

            const res = await fetch(`/administrasi/monitoring-mandor/api/data?${params.toString()}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!res.ok) {
                throw new Error(`Gagal memuat data (HTTP ${res.status})`);
            }

            const json = await res.json();
            if (json.success) {
                setData(json);
                setSelectedYears(json.meta.selected_years || []);
            } else {
                throw new Error(json.message || 'Gagal memproses data');
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'Terjadi kesalahan sistem');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Quick Year Presets
    const availableYears = data?.meta?.available_years || [];

    const handleApplyYears = (newYears) => {
        setSelectedYears(newYears);
        fetchData(newYears);
    };

    const handleSelectAllYears = () => {
        setSelectedYears(availableYears);
        fetchData(availableYears);
    };

    const handleSelectLast3Years = () => {
        const last3 = availableYears.slice(-3);
        setSelectedYears(last3);
        fetchData(last3);
    };

    // Custom Tooltip for Dual-Axis Combo Charts
    const CustomComboTooltip = ({ active, payload, label }) => {
        if (!active || !payload || !payload.length) return null;
        return (
            <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg text-xs space-y-1 z-50">
                <div className="font-bold text-slate-800 border-b border-slate-100 pb-1 mb-1">{label}</div>
                {payload.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 font-medium" style={{ color: entry.color }}>
                            <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: entry.color }} />
                            {entry.name}:
                        </span>
                        <span className="font-semibold text-slate-700">
                            {entry.dataKey.startsWith('pct_') ? `${entry.value}%` : entry.value}
                        </span>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Monitoring Mandor</h1>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Analisis dinamik retensi, kelulusan, dan status exist vs resign mandor dari database.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => fetchData(selectedYears)}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                        title="Segarkan Data"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                    </button>
                    <a
                        href="/administrasi/mandor"
                        className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-semibold shadow-xs transition-all"
                    >
                        <HardHat className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ke Database Mandor</span>
                    </a>
                </div>
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Mandor</div>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">
                            {loading ? '...' : (data?.kpi?.total_mandor ?? 0).toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Tercatat di sistem</div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mandor Aktif / Eksis</div>
                        <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                            {loading ? '...' : (data?.kpi?.total_exist ?? 0).toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            {data?.kpi?.total_mandor ? `${Math.round(((data.kpi.total_exist || 0) / data.kpi.total_mandor) * 100)}% dari total` : '0%'}
                        </div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <UserCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mandor Resign</div>
                        <div className="text-2xl font-extrabold text-rose-600 mt-1">
                            {loading ? '...' : (data?.kpi?.total_resign ?? 0).toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            {data?.kpi?.total_mandor ? `${Math.round(((data.kpi.total_resign || 0) / data.kpi.total_mandor) * 100)}% dari total` : '0%'}
                        </div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <UserX className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tingkat Retensi</div>
                        <div className="text-2xl font-extrabold text-amber-600 mt-1">
                            {loading ? '...' : `${data?.kpi?.retention_rate ?? 0}%`}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{data?.kpi?.total_kebun ?? 0} Unit Kebun Aktif</div>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Award className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-xs">
                <div className="flex flex-wrap gap-2">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                                    isActive
                                        ? 'bg-[#509c38] text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Multi-Year Global Filter Bar (Active for Tab 1, 2, 3, 4) */}
            {activeTab !== 'usia' && (
                <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-100 shadow-xs flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                            <Filter className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Filter Tahun Angkatan:</span>
                        </div>
                        
                        <ExcelFilterDropdown
                            label="Tahun"
                            items={availableYears.map(yr => ({ id: yr, label: `Tahun ${yr}` }))}
                            selected={selectedYears}
                            onApply={handleApplyYears}
                        />

                        {/* Badges of selected years */}
                        <div className="flex flex-wrap items-center gap-1">
                            {selectedYears.map(yr => (
                                <span
                                    key={yr}
                                    className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"
                                >
                                    {yr}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSelectLast3Years}
                            className="px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-200"
                        >
                            3 Tahun Terakhir
                        </button>
                        <button
                            onClick={handleSelectAllYears}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                        >
                            Semua Tahun
                        </button>
                    </div>
                </div>
            )}

            {/* TAB CONTENT */}
            {loading ? (
                <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center space-y-3">
                    <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                    <div className="text-sm font-semibold text-slate-700">Memuat analisis data mandor...</div>
                    <div className="text-xs text-slate-400">Menghitung agregasi exist vs resign dari database</div>
                </div>
            ) : error ? (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl text-center space-y-2">
                    <div className="font-bold text-sm">Gagal Menampilkan Data</div>
                    <div className="text-xs">{error}</div>
                    <button
                        onClick={() => fetchData()}
                        className="mt-2 px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700"
                    >
                        Coba Lagi
                    </button>
                </div>
            ) : (
                <>
                    {activeTab === 'pt' && (
                        <TabExistResignPT
                            data={data.tab1}
                            selectedYears={selectedYears}
                            CustomTooltip={CustomComboTooltip}
                        />
                    )}

                    {activeTab === 'angkatan' && (
                        <TabExistResignAngkatan
                            data={data.tab2}
                            selectedYears={selectedYears}
                            CustomTooltip={CustomComboTooltip}
                        />
                    )}

                    {activeTab === 'pendidikan' && (
                        <TabExistResignPendidikan
                            data={data.tab3}
                            selectedYears={selectedYears}
                            eduFilterLevel={eduFilterLevel}
                            setEduFilterLevel={setEduFilterLevel}
                            CustomTooltip={CustomComboTooltip}
                        />
                    )}

                    {activeTab === 'daerah' && (
                        <TabExistResignDaerah
                            data={data.tab4}
                            selectedYears={selectedYears}
                            CustomTooltip={CustomComboTooltip}
                        />
                    )}

                    {activeTab === 'usia' && (
                        <TabDemografiUsia data={data.tab5} />
                    )}
                </>
            )}
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TAB 1: Exist Vs Resign per PT
// -----------------------------------------------------------------------------------------
function TabExistResignPT({ data, selectedYears, CustomTooltip }) {
    if (!data) return null;
    const { matrix, totals_per_year, grand_total, chart_data } = data;

    return (
        <div className="space-y-6">
            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-800">
                            Grafik Exist vs Resign Mandor Berdasarkan Kebun
                        </h2>
                        <p className="text-xs text-slate-500">
                            Menampilkan perbandingan jumlah mandor aktif (Hijau) vs resign (Merah) beserta persentasenya
                        </p>
                    </div>
                </div>

                <div className="h-80 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chart_data} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                stroke="#64748b"
                                fontSize={11}
                                fontWeight={600}
                            />
                            <YAxis
                                yAxisId="left"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 100]}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend
                                verticalAlign="bottom"
                                wrapperStyle={{ paddingTop: 10 }}
                                iconType="circle"
                            />
                            <Bar yAxisId="left" dataKey="exist" name="Exist" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Bar yAxisId="left" dataKey="resign" name="Resign" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_exist"
                                name="% Exist"
                                stroke="#16a34a"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#16a34a', strokeWidth: 1, stroke: '#fff' }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_resign"
                                name="% Resign"
                                stroke="#dc2626"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#dc2626', strokeWidth: 1, stroke: '#fff' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table Section with Freeze Column */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Tabel Rekapitulasi Exist vs Resign per PT / Kebun</h3>
                        <p className="text-xs text-slate-400">Kolom Kebun difreeze untuk kemudahan navigasi multi-tahun</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-slate-700 border-collapse">
                        <thead>
                            {/* Year Tier Headers */}
                            <tr className="bg-[#1e3a8a] text-white">
                                <th
                                    rowSpan={2}
                                    className="sticky left-0 bg-[#1e3a8a] z-20 px-4 py-2.5 text-center font-bold border border-slate-300 w-32 shadow-xs"
                                >
                                    Kebun
                                </th>
                                {selectedYears.map(yr => (
                                    <th
                                        key={yr}
                                        colSpan={5}
                                        className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#2563eb]"
                                    >
                                        {yr}
                                    </th>
                                ))}
                                <th colSpan={5} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#1d4ed8]">
                                    Total / Akumulasi
                                </th>
                            </tr>

                            {/* Metric Tier Headers */}
                            <tr className="bg-[#bfdbfe] text-[#1e3a8a] font-bold">
                                {selectedYears.map(yr => (
                                    <React.Fragment key={yr}>
                                        <th className="px-2.5 py-2 text-center border border-slate-300 w-14">Exist</th>
                                        <th className="px-2.5 py-2 text-center border border-slate-300 w-14">Resign</th>
                                        <th className="px-2.5 py-2 text-center border border-slate-300 w-14">Total</th>
                                        <th className="px-2 py-2 text-center border border-slate-300 w-16">%Exist</th>
                                        <th className="px-2 py-2 text-center border border-slate-300 w-16">%Resign</th>
                                    </React.Fragment>
                                ))}
                                <th className="px-2.5 py-2 text-center border border-slate-300 w-14 bg-[#93c5fd]">Exist</th>
                                <th className="px-2.5 py-2 text-center border border-slate-300 w-14 bg-[#93c5fd]">Resign</th>
                                <th className="px-2.5 py-2 text-center border border-slate-300 w-14 bg-[#93c5fd]">Total</th>
                                <th className="px-2 py-2 text-center border border-slate-300 w-16 bg-[#93c5fd]">%Exist</th>
                                <th className="px-2 py-2 text-center border border-slate-300 w-16 bg-[#93c5fd]">%Resign</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {matrix.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                    {/* Sticky Kebun Column */}
                                    <td className="sticky left-0 bg-emerald-50/70 z-10 px-4 py-2 font-bold text-slate-800 text-center border border-slate-200">
                                        {row.kebun}
                                    </td>
                                    {selectedYears.map(yr => {
                                        const yData = row.years[yr] || { exist: 0, resign: 0, total: 0, pct_exist: 0, pct_resign: 0 };
                                        return (
                                            <React.Fragment key={yr}>
                                                <td className="px-2.5 py-2 text-center border border-slate-200 font-medium text-emerald-700">
                                                    {yData.exist}
                                                </td>
                                                <td className="px-2.5 py-2 text-center border border-slate-200 font-medium text-rose-700">
                                                    {yData.resign}
                                                </td>
                                                <td className="px-2.5 py-2 text-center border border-slate-200 font-medium text-slate-800">
                                                    {yData.total}
                                                </td>
                                                <td className="px-2 py-2 text-center border border-slate-200 text-slate-600 font-semibold">
                                                    {yData.pct_exist}%
                                                </td>
                                                <td className="px-2 py-2 text-center border border-slate-200 text-slate-600 font-semibold">
                                                    {yData.pct_resign}%
                                                </td>
                                            </React.Fragment>
                                        );
                                    })}
                                    {/* Grand Total per row */}
                                    <td className="px-2.5 py-2 text-center border border-slate-200 font-bold text-emerald-800 bg-blue-50/30">
                                        {row.total_exist}
                                    </td>
                                    <td className="px-2.5 py-2 text-center border border-slate-200 font-bold text-rose-800 bg-blue-50/30">
                                        {row.total_resign}
                                    </td>
                                    <td className="px-2.5 py-2 text-center border border-slate-200 font-bold text-slate-900 bg-blue-50/30">
                                        {row.total}
                                    </td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-bold text-emerald-700 bg-blue-50/30">
                                        {row.pct_exist}%
                                    </td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-bold text-rose-700 bg-blue-50/30">
                                        {row.pct_resign}%
                                    </td>
                                </tr>
                            ))}

                            {/* Summary Total Row */}
                            <tr className="bg-[#bfdbfe] font-extrabold text-[#1e3a8a]">
                                <td className="sticky left-0 bg-[#bfdbfe] z-10 px-4 py-2.5 text-center border border-slate-300">
                                    Total
                                </td>
                                {selectedYears.map(yr => {
                                    const yTot = totals_per_year[yr] || { exist: 0, resign: 0, total: 0, pct_exist: 0, pct_resign: 0 };
                                    return (
                                        <React.Fragment key={yr}>
                                            <td className="px-2.5 py-2.5 text-center border border-slate-300">{yTot.exist}</td>
                                            <td className="px-2.5 py-2.5 text-center border border-slate-300">{yTot.resign}</td>
                                            <td className="px-2.5 py-2.5 text-center border border-slate-300">{yTot.total}</td>
                                            <td className="px-2 py-2.5 text-center border border-slate-300">{yTot.pct_exist}%</td>
                                            <td className="px-2 py-2.5 text-center border border-slate-300">{yTot.pct_resign}%</td>
                                        </React.Fragment>
                                    );
                                })}
                                <td className="px-2.5 py-2.5 text-center border border-slate-300 bg-[#93c5fd]">{grand_total.exist}</td>
                                <td className="px-2.5 py-2.5 text-center border border-slate-300 bg-[#93c5fd]">{grand_total.resign}</td>
                                <td className="px-2.5 py-2.5 text-center border border-slate-300 bg-[#93c5fd]">{grand_total.total}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300 bg-[#93c5fd]">{grand_total.pct_exist}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300 bg-[#93c5fd]">{grand_total.pct_resign}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TAB 2: Exist Vs Resign per Angkatan
// -----------------------------------------------------------------------------------------
function TabExistResignAngkatan({ data, selectedYears, CustomTooltip }) {
    if (!data) return null;
    const { kebun_list, years_data, chart_data } = data;

    return (
        <div className="space-y-6">
            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-800">
                            Grafik Exist vs Resign Lulusan Mandor per Angkatan
                        </h2>
                        <p className="text-xs text-slate-500">
                            Perbandingan kelulusan tiap batch angkatan (PMT) pada tahun terpilih
                        </p>
                    </div>
                </div>

                <div className="h-80 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chart_data} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                stroke="#64748b"
                                fontSize={11}
                                fontWeight={600}
                            />
                            <YAxis
                                yAxisId="left"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 100]}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: 10 }} />
                            <Bar yAxisId="left" dataKey="exist" name="Exist" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Bar yAxisId="left" dataKey="resign" name="Resign" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_exist"
                                name="% Exist"
                                stroke="#16a34a"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#16a34a' }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_resign"
                                name="% Resign"
                                stroke="#dc2626"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#dc2626' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Tabel Rekapitulasi per Angkatan & Penempatan Kebun</h3>
                        <p className="text-xs text-slate-400">Dikelompokkan berdasarkan Tahun &rarr; Angkatan (PMT)</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-slate-700 border-collapse">
                        <thead>
                            <tr className="bg-[#bbf7d0] text-emerald-950 font-bold">
                                <th rowSpan={2} className="px-3 py-2 text-center border border-slate-300 w-20 bg-[#86efac]">
                                    Tahun
                                </th>
                                <th rowSpan={2} className="px-3 py-2 text-center border border-slate-300 w-24 bg-[#86efac]">
                                    Angkatan
                                </th>
                                {kebun_list.map(k => (
                                    <th key={k} colSpan={2} className="px-2 py-1.5 text-center border border-slate-300">
                                        {k}
                                    </th>
                                ))}
                                <th colSpan={2} className="px-2 py-1.5 text-center border border-slate-300 bg-[#4ade80]">
                                    Total
                                </th>
                            </tr>
                            <tr className="bg-[#dcfce7] text-emerald-900 font-semibold">
                                {kebun_list.map(k => (
                                    <React.Fragment key={k}>
                                        <th className="px-2 py-1 text-center border border-slate-300 w-12 text-emerald-700">Exist</th>
                                        <th className="px-2 py-1 text-center border border-slate-300 w-12 text-rose-700">Resign</th>
                                    </React.Fragment>
                                ))}
                                <th className="px-2 py-1 text-center border border-slate-300 w-14 bg-[#86efac] text-emerald-900 font-bold">Exist</th>
                                <th className="px-2 py-1 text-center border border-slate-300 w-14 bg-[#86efac] text-rose-900 font-bold">Resign</th>
                            </tr>
                        </thead>
                        <tbody>
                            {years_data.map((yGroup) => {
                                const yr = yGroup.year;
                                const rowCount = yGroup.rows.length + 1; // including total row
                                return (
                                    <React.Fragment key={yr}>
                                        {yGroup.rows.map((row, rIdx) => (
                                            <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                                                {rIdx === 0 && (
                                                    <td
                                                        rowSpan={rowCount}
                                                        className="px-3 py-2 font-bold text-center border border-slate-300 bg-sky-50 text-sky-900 align-middle"
                                                    >
                                                        {yr}
                                                    </td>
                                                )}
                                                <td className="px-3 py-2 font-bold text-center border border-slate-300 bg-emerald-50/40 text-slate-800">
                                                    {row.angkatan}
                                                </td>
                                                {kebun_list.map(k => (
                                                    <React.Fragment key={k}>
                                                        <td className="px-2 py-1.5 text-center border border-slate-200 font-medium text-emerald-700">
                                                            {row.kebun[k]?.exist ?? 0}
                                                        </td>
                                                        <td className="px-2 py-1.5 text-center border border-slate-200 font-medium text-rose-700">
                                                            {row.kebun[k]?.resign ?? 0}
                                                        </td>
                                                    </React.Fragment>
                                                ))}
                                                <td className="px-2 py-1.5 text-center border border-slate-300 font-bold text-emerald-800 bg-emerald-50">
                                                    {row.total_exist}
                                                </td>
                                                <td className="px-2 py-1.5 text-center border border-slate-300 font-bold text-rose-800 bg-rose-50">
                                                    {row.total_resign}
                                                </td>
                                            </tr>
                                        ))}
                                        {/* Total Row per Year */}
                                        <tr className="bg-[#65a30d] text-white font-bold">
                                            <td className="px-3 py-2 text-center border border-slate-300">Total</td>
                                            {kebun_list.map(k => (
                                                <React.Fragment key={k}>
                                                    <td className="px-2 py-1.5 text-center border border-slate-300">
                                                        {yGroup.totals.kebun[k]?.exist ?? 0}
                                                    </td>
                                                    <td className="px-2 py-1.5 text-center border border-slate-300">
                                                        {yGroup.totals.kebun[k]?.resign ?? 0}
                                                    </td>
                                                </React.Fragment>
                                            ))}
                                            <td className="px-2 py-1.5 text-center border border-slate-300 bg-[#4d7c0f]">
                                                {yGroup.totals.grand_exist}
                                            </td>
                                            <td className="px-2 py-1.5 text-center border border-slate-300 bg-[#4d7c0f]">
                                                {yGroup.totals.grand_resign}
                                            </td>
                                        </tr>
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TAB 3: Exist Vs Resign per Pendidikan
// -----------------------------------------------------------------------------------------
function TabExistResignPendidikan({ data, selectedYears, eduFilterLevel, setEduFilterLevel, CustomTooltip }) {
    if (!data) return null;
    const { year, rows, totals, campus_data } = data;

    // Filter chart data by selected education level (SMA, D1/D4, S1)
    const chartData = useMemo(() => {
        return rows.map(r => {
            const e = r.exist[eduFilterLevel] || 0;
            const res = r.resign[eduFilterLevel] || 0;
            const pe = r.pct_exist[eduFilterLevel] || 0;
            const pr = r.pct_resign[eduFilterLevel] || 0;
            return {
                name: r.kebun,
                exist: e,
                resign: res,
                pct_exist: pe,
                pct_resign: pr,
            };
        });
    }, [rows, eduFilterLevel]);

    // Campus / School list for current education level
    const campusList = useMemo(() => {
        if (!campus_data || !campus_data[eduFilterLevel]) return [];
        return campus_data[eduFilterLevel];
    }, [campus_data, eduFilterLevel]);

    const isSchool = eduFilterLevel === 'SMA';
    const cardTitle = isSchool ? 'ASAL SEKOLAH' : 'ASAL UNIVERSITAS';
    const badgeText = `${campusList.length} ${isSchool ? 'Sekolah' : 'Kampus'}`;

    return (
        <div className="space-y-6">
            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-800">
                            Grafik Exist vs Resign Berdasarkan Jenjang Pendidikan ({eduFilterLevel})
                        </h2>
                        <p className="text-xs text-slate-500">
                            Perbandingan status exist dan resign berdasarkan kualifikasi pendidikan di setiap kebun
                        </p>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        {['SMA', 'D1/D4', 'S1'].map(lvl => (
                            <button
                                key={lvl}
                                onClick={() => setEduFilterLevel(lvl)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                    eduFilterLevel === lvl
                                        ? 'bg-blue-600 text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {lvl}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="h-80 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                stroke="#64748b"
                                fontSize={11}
                                fontWeight={600}
                            />
                            <YAxis
                                yAxisId="left"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 100]}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: 10 }} />
                            <Bar yAxisId="left" dataKey="exist" name={`Exist (${eduFilterLevel})`} fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Bar yAxisId="left" dataKey="resign" name={`Resign (${eduFilterLevel})`} fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_exist"
                                name="% Exist"
                                stroke="#16a34a"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#16a34a' }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_resign"
                                name="% Resign"
                                stroke="#dc2626"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#dc2626' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ASAL UNIVERSITAS / SEKOLAH CARD (Matching User Reference Image) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <GraduationCap className="w-5 h-5 text-emerald-700" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-slate-800 tracking-wide uppercase">
                                {cardTitle}
                            </h2>
                            <p className="text-xs text-slate-500">
                                Distribusi asal institusi pendidikan mandor untuk jenjang {eduFilterLevel}
                            </p>
                        </div>
                    </div>

                    <div className="px-3 py-1 rounded-full text-xs font-bold border border-emerald-300 text-emerald-700 bg-emerald-50/70 shadow-2xs">
                        {badgeText}
                    </div>
                </div>

                {campusList.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                        Tidak ada data asal {isSchool ? 'sekolah' : 'kampus'} yang tercatat untuk jenjang {eduFilterLevel} pada tahun angkatan terpilih.
                    </div>
                ) : (
                    <div className="overflow-y-auto max-h-[420px] pr-2">
                        <div style={{ height: Math.max(260, campusList.length * 44) }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    layout="vertical"
                                    data={campusList}
                                    margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                                    <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={240}
                                        stroke="#334155"
                                        fontSize={11}
                                        fontWeight={600}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const item = payload[0].payload;
                                                return (
                                                    <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[200px]">
                                                        <div className="font-bold text-slate-100 border-b border-slate-700 pb-1">
                                                            {item.name}
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300">
                                                            <span>Total Lulusan:</span>
                                                            <span className="font-bold text-emerald-400">{item.total} orang</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300">
                                                            <span>Status Exist (Aktif):</span>
                                                            <span className="font-bold text-green-400">{item.exist} orang</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300">
                                                            <span>Status Resign:</span>
                                                            <span className="font-bold text-rose-400">{item.resign} orang</span>
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Bar
                                        dataKey="total"
                                        name="Jumlah Lulusan"
                                        fill="#649942"
                                        radius={[0, 8, 8, 0]}
                                        barSize={20}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Tabel Rekapitulasi per Jenjang Pendidikan (Tahun {year})</h3>
                        <p className="text-xs text-slate-400">Rincian jenjang SMA/SMK, D1/D4, dan S1 per kebun</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-slate-700 border-collapse">
                        <thead>
                            <tr className="bg-[#1e3a8a] text-white">
                                <th rowSpan={2} className="sticky left-0 bg-[#1e3a8a] z-20 px-4 py-2.5 text-center font-bold border border-slate-300 w-32">
                                    Kebun
                                </th>
                                <th colSpan={4} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#2563eb]">
                                    Exist
                                </th>
                                <th colSpan={4} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#dc2626]">
                                    Resign
                                </th>
                                <th colSpan={3} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#15803d]">
                                    % Exist
                                </th>
                                <th colSpan={3} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#b91c1c]">
                                    % Resign
                                </th>
                            </tr>
                            <tr className="bg-[#bfdbfe] text-[#1e3a8a] font-bold">
                                {/* Exist */}
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">SMA</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">D1/D4</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">S1</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14 bg-blue-200">Total</th>
                                {/* Resign */}
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">SMA</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">D1/D4</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-12">S1</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14 bg-rose-200">Total</th>
                                {/* % Exist */}
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">SMA</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">D1/D4</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">S1</th>
                                {/* % Resign */}
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">SMA</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">D1/D4</th>
                                <th className="px-2 py-1.5 text-center border border-slate-300 w-14">S1</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.map((r, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="sticky left-0 bg-emerald-50/70 z-10 px-4 py-2 font-bold text-slate-800 text-center border border-slate-200">
                                        {r.kebun}
                                    </td>
                                    {/* Exist */}
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-emerald-700">{r.exist['SMA']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-emerald-700">{r.exist['D1/D4']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-emerald-700">{r.exist['S1']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-bold text-emerald-800 bg-emerald-50/50">{r.exist.total}</td>
                                    {/* Resign */}
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-rose-700">{r.resign['SMA']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-rose-700">{r.resign['D1/D4']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-medium text-rose-700">{r.resign['S1']}</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-bold text-rose-800 bg-rose-50/50">{r.resign.total}</td>
                                    {/* % Exist */}
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_exist['SMA']}%</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_exist['D1/D4']}%</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_exist['S1']}%</td>
                                    {/* % Resign */}
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_resign['SMA']}%</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_resign['D1/D4']}%</td>
                                    <td className="px-2 py-2 text-center border border-slate-200 font-semibold">{r.pct_resign['S1']}%</td>
                                </tr>
                            ))}
                            {/* Total Row */}
                            <tr className="bg-[#bfdbfe] font-extrabold text-[#1e3a8a]">
                                <td className="sticky left-0 bg-[#bfdbfe] z-10 px-4 py-2.5 text-center border border-slate-300">
                                    Total
                                </td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.exist['SMA']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.exist['D1/D4']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.exist['S1']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300 bg-blue-300">{totals.exist.total}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.resign['SMA']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.resign['D1/D4']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.resign['S1']}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300 bg-rose-300">{totals.resign.total}</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_exist['SMA']}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_exist['D1/D4']}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_exist['S1']}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_resign['SMA']}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_resign['D1/D4']}%</td>
                                <td className="px-2 py-2.5 text-center border border-slate-300">{totals.pct_resign['S1']}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TAB 4: Exist Vs Resign per Asal Daerah
// -----------------------------------------------------------------------------------------
function TabExistResignDaerah({ data, selectedYears, CustomTooltip }) {
    if (!data) return null;
    const { years_data, chart_data } = data;

    return (
        <div className="space-y-6">
            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-800">
                            Grafik Exist vs Resign Berdasarkan Wilayah
                        </h2>
                        <p className="text-xs text-slate-500">
                            Distribusi wilayah (Sumatera, Kalbar, Non-Sumatera) berdasarkan data kolom Wilayah
                        </p>
                    </div>
                </div>

                <div className="h-80 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chart_data} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                stroke="#64748b"
                                fontSize={11}
                                fontWeight={600}
                            />
                            <YAxis
                                yAxisId="left"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke="#64748b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 100]}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: 10 }} />
                            <Bar yAxisId="left" dataKey="exist" name="Exist" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            <Bar yAxisId="left" dataKey="resign" name="Resign" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_exist"
                                name="% Exist"
                                stroke="#16a34a"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#16a34a' }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="pct_resign"
                                name="% Resign"
                                stroke="#dc2626"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#dc2626' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Tabel Rekapitulasi per Wilayah</h3>
                        <p className="text-xs text-slate-400">Dikelompokkan per tahun angkatan dan wilayah</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-slate-700 border-collapse">
                        <thead>
                            <tr className="bg-[#1e3a8a] text-white">
                                <th className="px-4 py-2.5 text-center font-bold border border-slate-300 w-24">Tahun</th>
                                <th className="px-4 py-2.5 text-center font-bold border border-slate-300">Wilayah</th>
                                <th className="px-3 py-2.5 text-center font-bold border border-slate-300 w-20">Exist</th>
                                <th className="px-3 py-2.5 text-center font-bold border border-slate-300 w-20">Resign</th>
                                <th className="px-3 py-2.5 text-center font-bold border border-slate-300 w-20">Total</th>
                                <th className="px-3 py-2.5 text-center font-bold border border-slate-300 w-24">% Exist</th>
                                <th className="px-3 py-2.5 text-center font-bold border border-slate-300 w-24">% Resign</th>
                            </tr>
                        </thead>
                        <tbody>
                            {years_data.map(yGroup => {
                                const yr = yGroup.year;
                                const rowCount = yGroup.rows.length + 1;
                                return (
                                    <React.Fragment key={yr}>
                                        {yGroup.rows.map((r, rIdx) => (
                                            <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                                                {rIdx === 0 && (
                                                    <td
                                                        rowSpan={rowCount}
                                                        className="px-3 py-2 font-bold text-center border border-slate-300 bg-sky-50 text-sky-900 align-middle"
                                                    >
                                                        {yr}
                                                    </td>
                                                )}
                                                <td className="px-4 py-2 text-center border border-slate-200 font-bold text-slate-800 bg-emerald-50/30">
                                                    {r.region}
                                                </td>
                                                <td className="px-3 py-2 text-center border border-slate-200 font-medium text-emerald-700">
                                                    {r.exist}
                                                </td>
                                                <td className="px-3 py-2 text-center border border-slate-200 font-medium text-rose-700">
                                                    {r.resign}
                                                </td>
                                                <td className="px-3 py-2 text-center border border-slate-200 font-bold text-slate-800">
                                                    {r.total}
                                                </td>
                                                <td className="px-3 py-2 text-center border border-slate-200 font-semibold text-emerald-700">
                                                    {r.pct_exist}%
                                                </td>
                                                <td className="px-3 py-2 text-center border border-slate-200 font-semibold text-rose-700">
                                                    {r.pct_resign}%
                                                </td>
                                            </tr>
                                        ))}
                                        {/* Total Row */}
                                        <tr className="bg-[#bfdbfe] font-extrabold text-[#1e3a8a]">
                                            <td className="px-4 py-2 text-center border border-slate-300">Total</td>
                                            <td className="px-3 py-2 text-center border border-slate-300">{yGroup.totals.exist}</td>
                                            <td className="px-3 py-2 text-center border border-slate-300">{yGroup.totals.resign}</td>
                                            <td className="px-3 py-2 text-center border border-slate-300">{yGroup.totals.total}</td>
                                            <td className="px-3 py-2 text-center border border-slate-300">{yGroup.totals.pct_exist}%</td>
                                            <td className="px-3 py-2 text-center border border-slate-300">{yGroup.totals.pct_resign}%</td>
                                        </tr>
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TAB 5: Demografi Usia
// -----------------------------------------------------------------------------------------
function TabDemografiUsia({ data }) {
    if (!data) return null;
    const { exist, resign } = data;

    return (
        <div className="space-y-6">
            {/* Top Demografi Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Exist Demografi Tube / Cylinder Progress */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <UserCheck className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Demografi Usia Mandor Exist</h3>
                                <p className="text-[11px] text-slate-400">Total: {exist.total} Mandor Aktif</p>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                            Eksis / Bekerja
                        </span>
                    </div>

                    {/* Cylinder / Bar list */}
                    <div className="space-y-3.5">
                        {exist.rows.map(item => (
                            <div key={item.umur} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-slate-700">Usia {item.umur} Thn</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-slate-400 text-[11px]">{item.total} orang</span>
                                        <span className="font-bold text-emerald-700">{item.persentase}%</span>
                                    </div>
                                </div>
                                <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500 to-green-600 rounded-full transition-all duration-500"
                                        style={{ width: `${item.persentase}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Table Exist */}
                    <div className="pt-2 border-t border-slate-100">
                        <table className="w-full text-xs text-slate-700 border-collapse">
                            <thead>
                                <tr className="bg-emerald-700 text-white font-bold">
                                    <th className="px-3 py-2 text-center border border-slate-300">Umur</th>
                                    <th className="px-3 py-2 text-center border border-slate-300">Total</th>
                                    <th className="px-3 py-2 text-center border border-slate-300">Persentase</th>
                                </tr>
                            </thead>
                            <tbody>
                                {exist.rows.map((r, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-3 py-1.5 text-center font-bold border border-slate-200 bg-emerald-50/50">{r.umur}</td>
                                        <td className="px-3 py-1.5 text-center font-semibold text-slate-800 border border-slate-200">{r.total}</td>
                                        <td className="px-3 py-1.5 text-center font-bold text-emerald-700 border border-slate-200">{r.persentase}%</td>
                                    </tr>
                                ))}
                                <tr className="bg-emerald-100 font-extrabold text-emerald-950">
                                    <td className="px-3 py-2 text-center border border-slate-300">Total</td>
                                    <td className="px-3 py-2 text-center border border-slate-300">{exist.total}</td>
                                    <td className="px-3 py-2 text-center border border-slate-300">{exist.percentage}%</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 2. Resign Demografi Tube / Cylinder Progress */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                                <UserX className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Demografi Usia Mandor Resign</h3>
                                <p className="text-[11px] text-slate-400">Total: {resign.total} Mandor Resign</p>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-bold">
                            Resign
                        </span>
                    </div>

                    {/* Cylinder / Bar list */}
                    <div className="space-y-3.5">
                        {resign.rows.map(item => (
                            <div key={item.umur} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-slate-700">Usia {item.umur} Thn</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-slate-400 text-[11px]">{item.total} orang</span>
                                        <span className="font-bold text-rose-700">{item.persentase}%</span>
                                    </div>
                                </div>
                                <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
                                    <div
                                        className="h-full bg-gradient-to-r from-rose-500 to-red-600 rounded-full transition-all duration-500"
                                        style={{ width: `${item.persentase}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Table Resign */}
                    <div className="pt-2 border-t border-slate-100">
                        <table className="w-full text-xs text-slate-700 border-collapse">
                            <thead>
                                <tr className="bg-rose-700 text-white font-bold">
                                    <th className="px-3 py-2 text-center border border-slate-300">Umur</th>
                                    <th className="px-3 py-2 text-center border border-slate-300">Total</th>
                                    <th className="px-3 py-2 text-center border border-slate-300">Persentase</th>
                                </tr>
                            </thead>
                            <tbody>
                                {resign.rows.map((r, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-3 py-1.5 text-center font-bold border border-slate-200 bg-rose-50/50">{r.umur}</td>
                                        <td className="px-3 py-1.5 text-center font-semibold text-slate-800 border border-slate-200">{r.total}</td>
                                        <td className="px-3 py-1.5 text-center font-bold text-rose-700 border border-slate-200">{r.persentase}%</td>
                                    </tr>
                                ))}
                                <tr className="bg-rose-100 font-extrabold text-rose-950">
                                    <td className="px-3 py-2 text-center border border-slate-300">Total</td>
                                    <td className="px-3 py-2 text-center border border-slate-300">{resign.total}</td>
                                    <td className="px-3 py-2 text-center border border-slate-300">{resign.percentage}%</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
