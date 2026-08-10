import React from 'react';
import Header from '../directives/header';
import Sidebar from '../directives/sidebar';
import Footer from '../directives/footer';
import { FaUsers, FaChartLine, FaBoxOpen, FaDollarSign } from 'react-icons/fa';
import '../styles/dashboard.css';

interface DashboardStat {
  title: string;
  value: string;
  change: string;
  period: string;
  icon: React.ReactNode;
  accent: string;
}

const Dashboard = () => {
  const stats: DashboardStat[] = [
    {
      title: 'Total Products',
      value: '60',
      change: '+12%',
      period: 'this month',
      icon: <FaChartLine />,
      accent: 'teal',
    },
    {
      title: 'Inventory',
      value: '3,517',
      change: '+8.2%',
      period: 'units in stock',
      icon: <FaUsers />,
      accent: 'violet',
    },
    {
      title: 'Orders',
      value: '156',
      change: '+24%',
      period: 'total orders',
      icon: <FaBoxOpen />,
      accent: 'blue',
    },
    {
      title: 'Average Price',
      value: '$235.15',
      change: '+5%',
      period: 'per product',
      icon: <FaDollarSign />,
      accent: 'mint',
    },
  ];

  return (
    <div className="admin-dashboard">
      <Header />
      <Sidebar />
      <div className="content-wrapper">
        <section className="content">
          <div className="welcome-section">
            <div className="welcome-header">
              <div className="welcome-content">
                <h1 className="welcome-title">Dashboard</h1>
                <p className="welcome-subtitle">Monitor your platform performance at a glance.</p>
              </div>
            </div>

            <div className="stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className={`stat-card accent-${stat.accent}`}>
                  <div className="stat-icon">{stat.icon}</div>
                  <div className="stat-content">
                    <p className="stat-title">{stat.title}</p>
                    <h3 className="stat-value">{stat.value}</h3>
                    <div className="stat-change">
                      <span className="change-amount">{stat.change}</span>
                      <span className="change-period">{stat.period}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
