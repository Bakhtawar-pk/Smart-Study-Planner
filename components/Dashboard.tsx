import React from 'react';
import { StudySession, Subject } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface DashboardProps {
  subjects: Subject[];
  sessions: StudySession[];
}

const Dashboard: React.FC<DashboardProps> = ({ subjects, sessions }) => {
  if (subjects.length === 0 || sessions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400">
        <BarChart className="w-12 h-12 mb-2 opacity-50" />
        <p>Add subjects and generate a plan to see stats.</p>
      </div>
    );
  }

  // Calculate Stats
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.completed).length;
  const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  
  const totalHoursPlanned = Math.round(sessions.reduce((acc, s) => acc + s.durationMinutes, 0) / 60);
  const totalHoursStudied = Math.round(sessions.filter(s => s.completed).reduce((acc, s) => acc + s.durationMinutes, 0) / 60);

  // Data for Subject Distribution Pie Chart
  const subjectDistribution = subjects.map(subject => {
    const subjectSessions = sessions.filter(s => s.subjectId === subject.id);
    const value = subjectSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    return { name: subject.name, value, color: subject.color };
  }).filter(d => d.value > 0);

  // Data for Daily Workload Bar Chart (Next 7 days)
  const today = new Date();
  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const dailyWorkload = next7Days.map(dateStr => {
    const mins = sessions
      .filter(s => s.date === dateStr)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return {
      date: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }),
      hours: Math.round((mins / 60) * 10) / 10
    };
  });

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Completion Rate</p>
            <p className="text-2xl font-bold text-slate-800">{completionRate}%</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Hours Studied</p>
            <p className="text-2xl font-bold text-slate-800">{totalHoursStudied} <span className="text-sm font-normal text-slate-400">/ {totalHoursPlanned} h</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-full">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Pending Sessions</p>
            <p className="text-2xl font-bold text-slate-800">{totalSessions - completedSessions}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Subject Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Time Allocation by Subject</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {subjectDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${Math.round(value / 60)} hours`, 'Time']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {subjectDistribution.map(s => (
              <div key={s.name} className="flex items-center gap-1.5 text-sm text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                {s.name}
              </div>
            ))}
          </div>
        </div>

        {/* Daily Workload */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Upcoming Workload (Hours)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyWorkload}>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
