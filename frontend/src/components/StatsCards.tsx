import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { CheckCircle, Clock, AlertCircle, ListTodo } from 'lucide-react';

interface Stats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completionPercentage: number;
}

const StatsCards: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    }
  };

  useEffect(() => {
    fetchStats();
    // In a real app, we'd listen for task updates or use React Query.
    // For this assignment, we will use an event listener pattern from the parent or just refetch.
    const interval = setInterval(fetchStats, 5000); // polling for dynamic updates
    return () => clearInterval(interval);
  }, []);

  if (!stats) return <div className="animate-pulse flex space-x-4 mb-8">Loading stats...</div>;

  const data = [
    { name: 'Completed', value: stats.completedTasks, color: '#10B981' }, // emerald-500
    { name: 'Pending', value: stats.pendingTasks, color: '#F59E0B' }, // amber-500
    { name: 'In Progress', value: stats.inProgressTasks, color: '#3B82F6' } // blue-500
  ].filter(item => item.value > 0);

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Dashboard Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-gray-400 flex items-center">
          <div className="p-3 rounded-full bg-gray-100 mr-4">
            <ListTodo className="h-6 w-6 text-gray-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Tasks</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalTasks}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-emerald-500 flex items-center">
          <div className="p-3 rounded-full bg-emerald-100 mr-4">
            <CheckCircle className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Completed</p>
            <p className="text-2xl font-bold text-gray-900">{stats.completedTasks}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-amber-500 flex items-center">
          <div className="p-3 rounded-full bg-amber-100 mr-4">
            <AlertCircle className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Pending</p>
            <p className="text-2xl font-bold text-gray-900">{stats.pendingTasks}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-5 border-l-4 border-blue-500 flex items-center">
          <div className="p-3 rounded-full bg-blue-100 mr-4">
            <Clock className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Completion %</p>
            <p className="text-2xl font-bold text-gray-900">{stats.completionPercentage}%</p>
          </div>
        </div>
      </div>

      {stats.totalTasks > 0 && (
        <div className="bg-white rounded-lg shadow p-5 h-64 flex flex-col justify-center border border-gray-100">
           <h3 className="text-sm font-semibold text-gray-700 mb-2 text-center">Task Distribution</h3>
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={data}
                 cx="50%"
                 cy="50%"
                 innerRadius={60}
                 outerRadius={80}
                 paddingAngle={5}
                 dataKey="value"
               >
                 {data.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={entry.color} />
                 ))}
               </Pie>
               <RechartsTooltip />
               <Legend />
             </PieChart>
           </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default StatsCards;
