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
    Award,
    Briefcase
} from 'lucide-react';
import ExcelFilterDropdown from './Components/ExcelFilterDropdown.jsx';

const TABS = [
    { id: 'pt', label: 'Exist Vs Resign : PT', icon: Building2 },
    { id: 'angkatan', label: 'Exist Vs Resign : Angkatan', icon: Layers },
    { id: 'pendidikan', label: 'Exist Vs Resign : Pendidikan', icon: GraduationCap },
    { id: 'daerah', label: 'Exist Vs Resign : Asal Daerah', icon: MapPin },
    { id: 'jabatan', label: 'Exist Vs Resign : Jabatan', icon: Briefcase },
    { id: 'usia', label: 'Demografi Usia', icon: Users },
];

const formatRupiah = (val) => {
    if (val === null || val === undefined || val === '') return '-';
    const num = Number(val);
    if (Number.isNaN(num)) return '-';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
};

const formatAvgHke = (val) => {
    if (val === null || val === undefined || val === '') return '-';
    const num = Number(val);
    if (Number.isNaN(num)) return '-';
    return Number.isInteger(num) ? `${num}` : num.toFixed(1);
};

export default function MonitoringMandorApp() {
    const [activeTab, setActiveTab] = useState('pt');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    // Filter states
    const [selectedYears, setSelectedYears] = useState([]);
    const [selectedRegions, setSelectedRegions] = useState([]);
    const [eduFilterLevel, setEduFilterLevel] = useState('D1/D4'); // for tab 3 chart

    // Fetch analytical data from backend based on global selected years & regions
    const fetchData = async (yearsToFetch = null, regionsToFetch = null) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (yearsToFetch && yearsToFetch.length > 0) {
                params.append('years', yearsToFetch.join(','));
            }
            const knownRegions = data?.meta?.available_regions || [];
            if (regionsToFetch && regionsToFetch.length > 0 && (knownRegions.length === 0 || regionsToFetch.length < knownRegions.length)) {
                params.append('regions', regionsToFetch.join(','));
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
                setSelectedRegions(json.meta.selected_regions || []);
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

    // Quick Year & Region Presets
    const availableYears = data?.meta?.available_years || [];
    const availableRegions = data?.meta?.available_regions || [];
    const isRegionFiltered = availableRegions.length > 0 && selectedRegions.length > 0 && selectedRegions.length < availableRegions.length;

    const handleApplyYears = (newYears) => {
        setSelectedYears(newYears);
        fetchData(newYears, selectedRegions);
    };

    const handleSelectAllYears = () => {
        setSelectedYears(availableYears);
        fetchData(availableYears, selectedRegions);
    };

    const handleSelectLast3Years = () => {
        const last3 = availableYears.slice(-3);
        setSelectedYears(last3);
        fetchData(last3, selectedRegions);
    };

    const handleApplyRegions = (newRegions) => {
        setSelectedRegions(newRegions);
        fetchData(selectedYears, newRegions);
    };

    const handleSelectAllRegions = () => {
        setSelectedRegions(availableRegions);
        fetchData(selectedYears, availableRegions);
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
                        onClick={() => fetchData(selectedYears, selectedRegions)}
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
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            {(isRegionFiltered || (availableYears.length > 0 && selectedYears.length < availableYears.length))
                                ? 'Sesuai filter aktif'
                                : 'Sesuai tahun & region'}
                        </div>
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

            {/* Multi-Year & Region Global Filter Bar */}
            <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-100 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-wrap">
                    {activeTab !== 'usia' && (
                        <div className="flex items-center gap-2.5 flex-wrap">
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
                    )}

                    {/* Region Filter */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Filter Region:</span>
                        </div>

                        <ExcelFilterDropdown
                            label="Region"
                            items={availableRegions.map(reg => ({ id: reg, label: reg }))}
                            selected={selectedRegions}
                            onApply={handleApplyRegions}
                        />

                        {isRegionFiltered && (
                            <div className="flex flex-wrap items-center gap-1">
                                {selectedRegions.map(reg => (
                                    <span
                                        key={reg}
                                        className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200"
                                    >
                                        {reg}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {isRegionFiltered && (
                        <button
                            onClick={handleSelectAllRegions}
                            className="px-2.5 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
                        >
                            Semua Region
                        </button>
                    )}
                    {activeTab !== 'usia' && (
                        <>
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
                        </>
                    )}
                </div>
            </div>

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
                        onClick={() => fetchData(selectedYears, selectedRegions)}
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

                    {activeTab === 'jabatan' && (
                        <TabExistResignJabatan
                            data={data.tab6}
                            selectedYears={selectedYears}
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
                                <th colSpan={2} className="px-3 py-2 text-center font-bold border border-slate-300 bg-[#0f766e]">
                                    Rata-Rata Kebun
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
                                <th className="px-3 py-2 text-center border border-slate-300 min-w-[120px] bg-teal-100 text-teal-900 whitespace-nowrap">Avg Upah Kerja</th>
                                <th className="px-2.5 py-2 text-center border border-slate-300 min-w-[85px] bg-teal-100 text-teal-900 whitespace-nowrap">Avg HKE</th>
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
                                    <td className="px-3 py-2 text-right border border-slate-200 font-semibold text-teal-800 bg-teal-50/30 whitespace-nowrap tabular-nums">
                                        {formatRupiah(row.avg_upah)}
                                    </td>
                                    <td className="px-2.5 py-2 text-center border border-slate-200 font-semibold text-teal-800 bg-teal-50/30 whitespace-nowrap tabular-nums">
                                        {formatAvgHke(row.avg_hke)}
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
                                <td className="px-3 py-2.5 text-right border border-slate-300 bg-teal-200/70 text-teal-950 whitespace-nowrap tabular-nums">
                                    {formatRupiah(grand_total.avg_upah)}
                                </td>
                                <td className="px-2.5 py-2.5 text-center border border-slate-300 bg-teal-200/70 text-teal-950 whitespace-nowrap tabular-nums">
                                    {formatAvgHke(grand_total.avg_hke)}
                                </td>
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

// -----------------------------------------------------------------------------------------
// TAB 6: Exist Vs Resign berdasarkan Jabatan Awal & Persebaran Jabatan Saat Ini (Exist)
// -----------------------------------------------------------------------------------------
function TabExistResignJabatan({ data, selectedYears }) {
    if (!data) return null;
    const { rows = [], totals = {}, empty_jabatan_count = 0, current_exist = {} } = data;
    const currentRows = current_exist.rows || [];
    const totalPopulatedCurrent = current_exist.total_populated || 0;
    const emptyCurrentCount = current_exist.empty_count || 0;
    const yearSummaryLabel = selectedYears?.length ? selectedYears.join(', ') : '-';

    return (
        <div className="space-y-6">
            {/* BAGIAN 1 (ATAS): Perbandingan Jabatan Awal (Exist vs Resign) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Briefcase className="w-4 h-4 text-emerald-700" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-800">
                                Grafik Perbandingan Jabatan Awal : Exist vs Resign
                            </h2>
                            <p className="text-xs text-slate-500">
                                Perbandingan jumlah mandor aktif (Hijau) vs resign (Merah) berdasarkan kolom jabatan awal untuk tahun angkatan {yearSummaryLabel}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {empty_jabatan_count > 0 && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                {empty_jabatan_count} data jabatan awal kosong
                            </span>
                        )}
                        <span className="px-3 py-1 rounded-full text-xs font-bold border border-emerald-300 text-emerald-700 bg-emerald-50/70">
                            {rows.length} Jabatan Awal
                        </span>
                    </div>
                </div>

                {rows.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                        Tidak ada data jabatan awal yang tercatat untuk tahun angkatan terpilih.
                    </div>
                ) : (
                    <div className="overflow-y-auto max-h-[460px] pr-2">
                        <div style={{ height: Math.max(300, rows.length * 46) }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    layout="vertical"
                                    data={rows}
                                    margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                                    <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={230}
                                        stroke="#334155"
                                        fontSize={11}
                                        fontWeight={600}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (!active || !payload || !payload.length) return null;
                                            const item = payload[0].payload;
                                            return (
                                                <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[210px]">
                                                    <div className="font-bold text-slate-100 border-b border-slate-700 pb-1">
                                                        {item.name}
                                                    </div>
                                                    <div className="flex justify-between items-center text-slate-300">
                                                        <span>Exist (Aktif):</span>
                                                        <span className="font-bold text-green-400">
                                                            {item.exist} orang ({item.pct_exist}%)
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-slate-300">
                                                        <span>Resign:</span>
                                                        <span className="font-bold text-rose-400">
                                                            {item.resign} orang ({item.pct_resign}%)
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-slate-200 border-t border-slate-700 pt-1">
                                                        <span>Total Jabatan Awal:</span>
                                                        <span className="font-bold">{item.total} orang</span>
                                                    </div>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Legend verticalAlign="top" height={34} iconType="circle" />
                                    <Bar dataKey="exist" name="Exist (Aktif)" fill="#22c55e" radius={[0, 6, 6, 0]} barSize={14} />
                                    <Bar dataKey="resign" name="Resign" fill="#ef4444" radius={[0, 6, 6, 0]} barSize={14} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Tabel Rekapitulasi Perbandingan Jabatan Awal */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                    <h3 className="text-sm font-bold text-slate-800">Tabel Rekapitulasi Perbandingan Jabatan Awal (Exist vs Resign)</h3>
                    <p className="text-xs text-slate-400">Menampilkan detail jumlah dan persentase exist vs resign pada setiap jabatan awal</p>
                </div>

                <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                    <table className="w-full text-xs text-slate-700 border-collapse">
                        <thead className="sticky top-0 z-10">
                            <tr className="bg-[#509c38] text-white font-bold">
                                <th className="px-3 py-2.5 border border-[#43832f] text-center w-12">No</th>
                                <th className="px-4 py-2.5 border border-[#43832f] text-left">Jabatan Awal</th>
                                <th className="px-3 py-2.5 border border-[#43832f] text-center bg-emerald-700">Exist</th>
                                <th className="px-3 py-2.5 border border-[#43832f] text-center bg-rose-700">Resign</th>
                                <th className="px-3 py-2.5 border border-[#43832f] text-center">Total</th>
                                <th className="px-3 py-2.5 border border-[#43832f] text-center bg-emerald-800">% Exist</th>
                                <th className="px-3 py-2.5 border border-[#43832f] text-center bg-rose-800">% Resign</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-4 py-8 text-center text-slate-400">
                                        Tidak ada data jabatan awal yang tersedia.
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {rows.map((r, idx) => (
                                        <tr key={r.name} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-3 py-2 text-center border border-slate-200 text-slate-400 font-medium">{idx + 1}</td>
                                            <td className="px-4 py-2 text-left font-bold border border-slate-200 text-slate-800">{r.name}</td>
                                            <td className="px-3 py-2 text-center border border-slate-200 text-emerald-700 font-semibold">{r.exist}</td>
                                            <td className="px-3 py-2 text-center border border-slate-200 text-rose-600 font-semibold">{r.resign}</td>
                                            <td className="px-3 py-2 text-center border border-slate-200 font-bold text-slate-900">{r.total}</td>
                                            <td className="px-3 py-2 text-center border border-slate-200 bg-emerald-50/40 text-emerald-700 font-bold">{r.pct_exist}%</td>
                                            <td className="px-3 py-2 text-center border border-slate-200 bg-rose-50/40 text-rose-700 font-bold">{r.pct_resign}%</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-[#bfdbfe] font-extrabold text-[#1e3a8a] sticky bottom-0">
                                        <td colSpan="2" className="px-4 py-2.5 text-center border border-slate-300">Total Keseluruhan</td>
                                        <td className="px-3 py-2.5 text-center border border-slate-300">{totals.exist ?? 0}</td>
                                        <td className="px-3 py-2.5 text-center border border-slate-300">{totals.resign ?? 0}</td>
                                        <td className="px-3 py-2.5 text-center border border-slate-300">{totals.total ?? 0}</td>
                                        <td className="px-3 py-2.5 text-center border border-slate-300">{totals.pct_exist ?? 0}%</td>
                                        <td className="px-3 py-2.5 text-center border border-slate-300">{totals.pct_resign ?? 0}%</td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* BAGIAN 2 (BAWAH): Persebaran Jabatan Saat Ini (Khusus Mandor Exist) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                            <UserCheck className="w-4 h-4 text-emerald-700" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-slate-800 tracking-wide uppercase">
                                PERSEBARAN JABATAN SAAT INI (MANDOR EXIST)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Distribusi posisi/jabatan terkini dari {totalPopulatedCurrent} mandor yang berstatus Exist (aktif bekerja) pada tahun angkatan {yearSummaryLabel}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {emptyCurrentCount > 0 && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                {emptyCurrentCount} exist belum terisi
                            </span>
                        )}
                        <span className="px-3 py-1 rounded-full text-xs font-bold border border-emerald-300 text-emerald-700 bg-emerald-50/70">
                            {currentRows.length} Jabatan Saat Ini
                        </span>
                    </div>
                </div>

                {currentRows.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                        Belum ada data jabatan saat ini yang tercatat untuk mandor berstatus Exist pada tahun angkatan terpilih.
                    </div>
                ) : (
                    <>
                        <div className="overflow-y-auto max-h-[420px] pr-2">
                            <div style={{ height: Math.max(260, currentRows.length * 42) }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        layout="vertical"
                                        data={currentRows}
                                        margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                                        <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            width={230}
                                            stroke="#334155"
                                            fontSize={11}
                                            fontWeight={600}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            content={({ active, payload }) => {
                                                if (!active || !payload || !payload.length) return null;
                                                const item = payload[0].payload;
                                                return (
                                                    <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[200px]">
                                                        <div className="font-bold text-slate-100 border-b border-slate-700 pb-1">
                                                            {item.name}
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300">
                                                            <span>Mandor Exist:</span>
                                                            <span className="font-bold text-emerald-400">{item.total} orang</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300">
                                                            <span>Persentase:</span>
                                                            <span className="font-bold text-green-400">{item.persentase}%</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-slate-300 border-t border-slate-700 pt-1">
                                                            <span>Avg Upah Kerja:</span>
                                                            <span className="font-bold text-teal-300">{formatRupiah(item.avg_upah)}</span>
                                                        </div>
                                                    </div>
                                                );
                                            }}
                                        />
                                        <Bar
                                            dataKey="total"
                                            name="Jumlah Mandor Exist"
                                            fill="#649942"
                                            radius={[0, 8, 8, 0]}
                                            barSize={20}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Tabel Ringkasan Persebaran Jabatan Saat Ini */}
                        <div className="pt-2 border-t border-slate-100 overflow-x-auto max-h-[340px] overflow-y-auto">
                            <table className="w-full text-xs text-slate-700 border-collapse">
                                <thead className="sticky top-0 z-10">
                                    <tr className="bg-emerald-700 text-white font-bold">
                                        <th className="px-3 py-2 text-center border border-emerald-800 w-12">No</th>
                                        <th className="px-4 py-2 text-left border border-emerald-800">Jabatan Saat Ini</th>
                                        <th className="px-3 py-2 text-center border border-emerald-800">Jumlah Exist</th>
                                        <th className="px-3 py-2 text-center border border-emerald-800">Persentase</th>
                                        <th className="px-3 py-2 text-right border border-emerald-800 bg-teal-700 whitespace-nowrap">Avg Upah Kerja</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentRows.map((cr, idx) => (
                                        <tr key={cr.name} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-3 py-1.5 text-center border border-slate-200 text-slate-400 font-medium">{idx + 1}</td>
                                            <td className="px-4 py-1.5 text-left font-bold border border-slate-200 text-slate-800">{cr.name}</td>
                                            <td className="px-3 py-1.5 text-center font-semibold text-slate-800 border border-slate-200">{cr.total}</td>
                                            <td className="px-3 py-1.5 text-center font-bold text-emerald-700 border border-slate-200">{cr.persentase}%</td>
                                            <td className="px-3 py-1.5 text-right font-semibold text-teal-800 border border-slate-200 bg-teal-50/30 whitespace-nowrap tabular-nums">{formatRupiah(cr.avg_upah)}</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-emerald-100 font-extrabold text-emerald-950 sticky bottom-0">
                                        <td colSpan="2" className="px-4 py-2 text-center border border-slate-300">Total Terdata</td>
                                        <td className="px-3 py-2 text-center border border-slate-300">{totalPopulatedCurrent}</td>
                                        <td className="px-3 py-2 text-center border border-slate-300">100%</td>
                                        <td className="px-3 py-2 text-right border border-slate-300 bg-teal-200/70 text-teal-950 whitespace-nowrap tabular-nums">{formatRupiah(current_exist.avg_upah)}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
