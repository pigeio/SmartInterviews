import React from 'react';
import Navbar from '../components/Navbar';
import StatsCards from '../components/StatsCards';
import TaskBoard from '../components/TaskBoard';

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <StatsCards />
        <TaskBoard />
      </main>
    </div>
  );
};

export default Dashboard;
