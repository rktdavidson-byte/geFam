import React, { useMemo } from 'react';
import { Project, ProjectStatus, ProjectTaskStatus, ProgressCalculationMode } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface ProjectProgressChartProps {
  projects: Project[];
  isBalanceVisible: boolean;
}

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F97316', '#EF4444', '#EC4899'];

// Define types for Recharts custom components
interface CustomTooltipPayload {
    name: string;
    progression: number;
}

interface CustomLegendPayload {
  value: string;
  type: string;
  id: string;
  color: string;
}

const CustomTooltip = ({ active, payload }: { active?: boolean, payload?: { payload: CustomTooltipPayload }[] }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-mokafi-slate/80 backdrop-blur-sm border border-mokafi-border p-3 rounded-lg shadow-lg text-sm">
          <p className="font-bold text-mokafi-text-light mb-2">{data.name}</p>
          <div className="flex justify-between items-center space-x-4 text-white">
              <span>Progression:</span>
              <span className="font-semibold">
                {data.progression.toFixed(1)}%
              </span>
          </div>
        </div>
      );
    }
    return null;
};

const CustomLegend = ({ payload }: { payload?: CustomLegendPayload[] }) => {
  if (!payload) return null;

  return (
    <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 mt-4 text-xs">
      {
        payload.map((entry: CustomLegendPayload, index: number) => {
          const { color, value } = entry;
          return (
            <div key={`item-${index}`} className="flex items-center space-x-2">
              <div style={{ width: 12, height: 12, backgroundColor: color, borderRadius: '2px' }}></div>
              <span className="text-mokafi-text-dark">{value}</span>
            </div>
          )
        })
      }
    </div>
  );
};

export const ProjectProfitabilityChart: React.FC<ProjectProgressChartProps> = ({ projects }) => {
    const chartData = useMemo(() => {
        return projects
            .filter(p => p.status !== ProjectStatus.IDEA && p.status !== ProjectStatus.COMPLETED)
            .map((p, index) => {
                const totalTasks = p.tasks?.length || 0;
                const tasksCompleted = p.tasks?.filter(t => t.status === ProjectTaskStatus.DONE).length || 0;
                let progress = 0;

                switch (p.progressCalculationMode) {
                    case ProgressCalculationMode.MANUAL:
                        progress = p.manualProgress || 0;
                        break;
                    case ProgressCalculationMode.FINANCIAL:
                         if (p.targetAmount <= 0) progress = 0;
                         else progress = Math.min((p.currentAmount / p.targetAmount) * 100, 100);
                        break;
                    case ProgressCalculationMode.UNWEIGHTED_TASKS:
                        if (totalTasks === 0) progress = 0;
                        else progress = (tasksCompleted / totalTasks) * 100;
                        break;
                    case ProgressCalculationMode.WEIGHTED_TASKS:
                        if (totalTasks === 0) progress = 0;
                        else {
                            const completedWeight = p.tasks
                                .filter(t => t.status === ProjectTaskStatus.DONE)
                                .reduce((sum, task) => sum + (task.weight || 0), 0);
                            progress = Math.min(100, completedWeight);
                        }
                        break;
                    default:
                         progress = 0;
                }

                return {
                    name: p.name,
                    progression: progress,
                    fill: COLORS[index % COLORS.length]
                };
            });
    }, [projects]);
    
    const legendPayload: CustomLegendPayload[] = useMemo(() => chartData.map(entry => ({
        value: entry.name,
        type: 'square',
        id: entry.name,
        color: entry.fill
    })), [chartData]);


    if (chartData.length === 0) {
        return (
            <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg flex flex-col items-center justify-center min-h-[300px]">
                <h3 className="text-lg font-semibold mb-2 text-mokafi-text-light">Progression des Projets</h3>
                <p className="text-mokafi-text-dark text-center">Aucun projet en cours à afficher.</p>
            </div>
        );
    }
    
    const formatYAxis = (tick: number) => `${tick}%`;

    return (
        <div className="bg-mokafi-slate border border-mokafi-border p-6 rounded-xl shadow-lg h-[400px] flex flex-col">
            <h3 className="text-lg font-bold text-mokafi-text-light mb-4">Progression des Projets</h3>
            <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 50 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                        <XAxis dataKey="name" tick={false} axisLine={false} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatYAxis} domain={[0, 100]} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }}/>
                        <Legend
                          content={<CustomLegend payload={legendPayload} />}
                          verticalAlign="bottom"
                          wrapperStyle={{ position: 'relative', marginTop: '20px' }}
                        />
                        <Bar dataKey="progression" name="Progression" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};