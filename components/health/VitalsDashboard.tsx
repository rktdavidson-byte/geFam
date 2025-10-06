import React, { useState, useMemo } from 'react';
import { BloodPressureEntry, GlucoseEntry, WeightEntry } from '../../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { StethoscopeIcon } from '../icons/StethoscopeIcon';
import { BloodDropIcon } from '../icons/BloodDropIcon';
import { ScaleIcon } from '../icons/ScaleIcon';

interface VitalsDashboardProps {
  bloodPressureEntries: BloodPressureEntry[];
  glucoseEntries: GlucoseEntry[];
  weightEntries: WeightEntry[];
}

interface TooltipPayload {
    dataKey: string;
    stroke: string;
    value: number;
    unit: string;
    name: string;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean, payload?: TooltipPayload[], label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 p-2 rounded-lg shadow-lg text-xs">
          <p className="font-bold text-gray-200 mb-1">{label}</p>
          {payload.map((pld: TooltipPayload) => (
            <div key={pld.dataKey} style={{ color: pld.stroke }} className="flex justify-between items-center space-x-2">
              <span>{pld.name}:</span>
              <span className="font-semibold">{pld.value}{pld.unit}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
};

type VitalsTab = 'weight' | 'bp' | 'glucose';

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-mokafi-blue text-white' : 'bg-slate-800 hover:bg-slate-700'}`}>
        {label}
    </button>
);

const ChartContainer: React.FC<{ children: React.ReactElement, hasData: boolean }> = ({ children, hasData }) => {
    if (!hasData) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Pas assez de données pour afficher le graphique.</p>
            </div>
        );
    }
    return (
        <ResponsiveContainer width="100%" height="100%">
            {children}
        </ResponsiveContainer>
    );
};

export const VitalsDashboard: React.FC<VitalsDashboardProps> = ({ bloodPressureEntries, glucoseEntries, weightEntries }) => {
    const [activeTab, setActiveTab] = useState<VitalsTab>('weight');

    const { lastBp, lastGlucose, lastWeight } = useMemo(() => ({
        lastBp: [...bloodPressureEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0],
        lastGlucose: [...glucoseEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0],
        lastWeight: [...weightEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0],
    }), [bloodPressureEntries, glucoseEntries, weightEntries]);
    
    const chartData = useMemo(() => {
        const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
        
        if (activeTab === 'weight') {
            return [...weightEntries].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-30).map(e => ({ name: formatDate(e.date), 'Poids': e.weight }));
        }
        if (activeTab === 'bp') {
            return [...bloodPressureEntries].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-30).map(e => ({ name: formatDate(e.date), 'Systolique': e.systolic, 'Diastolique': e.diastolic }));
        }
        if (activeTab === 'glucose') {
            return [...glucoseEntries].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-30).map(e => ({ name: formatDate(e.date), 'Glycémie': e.level }));
        }
        return [];
    }, [activeTab, bloodPressureEntries, glucoseEntries, weightEntries]);

    const renderChart = () => {
        switch (activeTab) {
            case 'weight':
                return (
                    <ChartContainer hasData={chartData.length > 1}>
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis orientation="left" stroke="#A78BFA" fontSize={10} tickLine={false} axisLine={false} unit="kg" domain={['dataMin - 2', 'dataMax + 2']}/>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{fontSize: "12px"}} />
                            <Line type="monotone" dataKey="Poids" stroke="#A78BFA" name="Poids" unit="kg" strokeWidth={2} dot={{r: 3}} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ChartContainer>
                );
            case 'bp':
                return (
                    <ChartContainer hasData={chartData.length > 1}>
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis orientation="right" stroke="#F87171" fontSize={10} tickLine={false} axisLine={false} unit="mmHg" domain={['dataMin - 10', 'dataMax + 10']}/>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{fontSize: "12px"}} />
                            <Line type="monotone" dataKey="Systolique" stroke="#F87171" name="Systolique" unit="mmHg" strokeWidth={2} dot={{r: 3}} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="Diastolique" stroke="#fbbf24" name="Diastolique" unit="mmHg" strokeWidth={2} dot={{r: 3}} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ChartContainer>
                );
            case 'glucose':
                return (
                     <ChartContainer hasData={chartData.length > 1}>
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis orientation="right" stroke="#f472b6" fontSize={10} tickLine={false} axisLine={false} unit="mg/dL" domain={['dataMin - 10', 'dataMax + 10']}/>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{fontSize: "12px"}} />
                            <Line type="monotone" dataKey="Glycémie" stroke="#f472b6" name="Glycémie" unit="mg/dL" strokeWidth={2} dot={{r: 3}} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ChartContainer>
                );
            default: return null;
        }
    }


  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg shadow-md">
       <h3 className="text-lg font-semibold text-white mb-4">Suivi des Signes Vitaux & Poids</h3>
       
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-center">
            {/* Last BP */}
            <div className="bg-slate-800/50 p-3 rounded-lg">
                <div className="flex items-center justify-center space-x-2 mb-1">
                    <StethoscopeIcon className="w-4 h-4 text-red-400" />
                    <h4 className="text-sm font-semibold text-gray-300">Tension</h4>
                </div>
                {lastBp ? (
                    <>
                        <p className="text-xl font-bold text-white">{lastBp.systolic} / {lastBp.diastolic} <span className="text-sm font-normal text-gray-400">mmHg</span></p>
                        <p className="text-xs text-gray-500">{new Date(lastBp.date).toLocaleDateString('fr-FR')}</p>
                    </>
                ) : <p className="text-sm text-gray-500 pt-2">N/A</p>}
            </div>
             {/* Last Glucose */}
            <div className="bg-slate-800/50 p-3 rounded-lg">
                <div className="flex items-center justify-center space-x-2 mb-1">
                    <BloodDropIcon className="w-4 h-4 text-pink-400" />
                    <h4 className="text-sm font-semibold text-gray-300">Glycémie</h4>
                </div>
                {lastGlucose ? (
                    <>
                        <p className="text-xl font-bold text-white">{lastGlucose.level} <span className="text-sm font-normal text-gray-400">mg/dL</span></p>
                        <p className="text-xs text-gray-500">{new Date(lastGlucose.date).toLocaleDateString('fr-FR')}</p>
                    </>
                ) : <p className="text-sm text-gray-500 pt-2">N/A</p>}
            </div>
             {/* Last Weight */}
            <div className="bg-slate-800/50 p-3 rounded-lg">
                 <div className="flex items-center justify-center space-x-2 mb-1">
                    <ScaleIcon className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-sm font-semibold text-gray-300">Poids</h4>
                </div>
                {lastWeight ? (
                    <>
                        <p className="text-xl font-bold text-white">{lastWeight.weight} <span className="text-sm font-normal text-gray-400">kg</span></p>
                        <p className="text-xs text-gray-500">{new Date(lastWeight.date).toLocaleDateString('fr-FR')}</p>
                    </>
                ) : <p className="text-sm text-gray-500 pt-2">N/A</p>}
            </div>
       </div>

       <div className="flex justify-center mb-4 p-1 bg-slate-800/50 rounded-lg">
            <TabButton label="Poids" isActive={activeTab === 'weight'} onClick={() => setActiveTab('weight')} />
            <TabButton label="Tension" isActive={activeTab === 'bp'} onClick={() => setActiveTab('bp')} />
            <TabButton label="Glycémie" isActive={activeTab === 'glucose'} onClick={() => setActiveTab('glucose')} />
       </div>

       <div className="h-80">
        {renderChart()}
       </div>
    </div>
  );
};