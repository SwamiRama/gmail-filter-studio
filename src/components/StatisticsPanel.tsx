import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useStatistics } from '@/hooks/useStatistics';
import { useFilterStore } from '@/store/filterStore';

const COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
  '#06b6d4', '#f97316', '#6366f1', '#14b8a6', '#e11d48',
  '#84cc16', '#a855f7', '#0ea5e9', '#ef4444', '#22c55e',
];

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border bg-white p-4 dark:bg-surface-900">
      <p className="text-xs font-medium text-surface-500 uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

export function StatisticsPanel() {
  const stats = useStatistics();
  const filters = useFilterStore((s) => s.filters);
  const isDarkMode = useFilterStore((s) => s.isDarkMode);

  if (filters.length === 0) {
    return <div className="text-center text-sm text-surface-500 py-12">Import filters to see statistics.</div>;
  }

  if (!stats) return null;

  const textColor = isDarkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Filters" value={stats.totalFilters} />
        <StatCard label="Unique Labels" value={stats.uniqueLabels} />
        <StatCard label="With Label" value={stats.filtersWithLabel} />
        <StatCard label="With Forward" value={stats.filtersWithForward} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 dark:bg-surface-900">
          <h3 className="text-sm font-semibold mb-4">Label Usage</h3>
          {stats.labels.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.labels.slice(0, 12)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {stats.labels.slice(0, 12).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                    border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-surface-400 text-center py-8">No labels found</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {stats.labels.slice(0, 12).map((entry, i) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-surface-600 dark:text-surface-400">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 dark:bg-surface-900">
          <h3 className="text-sm font-semibold mb-4">Action Distribution</h3>
          {stats.actions.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.actions}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {stats.actions.map((_, i) => (
                    <Cell key={i} fill={COLORS[(i + 5) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                    border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-surface-400 text-center py-8">No actions found</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {stats.actions.map((entry, i) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[(i + 5) % COLORS.length] }} />
                <span className="text-surface-600 dark:text-surface-400">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5 dark:bg-surface-900">
        <h3 className="text-sm font-semibold mb-4">Top Senders</h3>
        {stats.senders.length > 0 ? (
          <ResponsiveContainer width="100%" height={Math.max(200, stats.senders.length * 32)}>
            <BarChart data={stats.senders} layout="vertical" margin={{ left: 10, right: 20 }}>
              <XAxis type="number" tick={{ fontSize: 12, fill: textColor }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={250} tick={{ fontSize: 11, fill: textColor }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                  border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-surface-400 text-center py-8">No sender data</p>
        )}
      </div>
    </div>
  );
}
