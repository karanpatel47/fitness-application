import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActivities } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Activity, Flame, Clock, TrendingUp, ChevronRight, Target } from 'lucide-react';

const Dashboard = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await getActivities();
        setActivities(response.data || []);
      } catch (error) {
        console.error("Failed to fetch activities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading your dashboard...</div>
      </div>
    );
  }

  const totalActivities = activities.length;
  const totalCalories = activities.reduce((sum, act) => sum + (act.caloriesBurned || 0), 0);
  const totalDuration = activities.reduce((sum, act) => sum + (act.duration || 0), 0);
  const recentActivities = [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  // Prepare chart data
  const chartData = activities.slice(-7).map(act => ({
    name: new Date(act.createdAt).toLocaleDateString(undefined, { weekday: 'short' }),
    calories: act.caloriesBurned,
    duration: act.duration
  }));

  const pieData = activities.reduce((acc, curr) => {
    const type = curr.type.replace('_', ' ');
    const existing = acc.find(item => item.name === type);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: type, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ['#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="text-gradient">Dashboard</h2>
        <p>Overview of your fitness journey</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass">
          <div className="stat-icon purple">
            <Activity size={24} />
          </div>
          <div className="stat-label">Total Workouts</div>
          <div className="stat-value">{totalActivities}</div>
          <div className="stat-change"><TrendingUp size={14} /> +2 this week</div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon orange">
            <Flame size={24} />
          </div>
          <div className="stat-label">Calories Burned</div>
          <div className="stat-value">{totalCalories}</div>
          <div className="stat-change"><TrendingUp size={14} /> Top 10%</div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon cyan">
            <Clock size={24} />
          </div>
          <div className="stat-label">Total Minutes</div>
          <div className="stat-value">{totalDuration}</div>
          <div className="stat-change"><TrendingUp size={14} /> On track</div>
        </div>
      </div>

      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="form-card glass">
          <h3 style={{ marginBottom: '24px' }}>Activity Trend</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1b25', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="calories" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorCalories)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="form-card glass">
          <h3 style={{ marginBottom: '24px' }}>Activity Distribution</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1b25', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="section-title">
        Recent Activity
        {activities.length > 0 && <span className="count">{recentActivities.length} of {activities.length}</span>}
      </div>

      {activities.length === 0 ? (
        <div className="empty-state form-card glass">
          <div className="icon"><Target size={48} className="text-gradient" /></div>
          <h3>No activities yet</h3>
          <p>Get started by tracking your first workout!</p>
          <button className="btn-primary" onClick={() => navigate('/activities')} style={{ marginTop: '16px' }}>
            Track Activity
          </button>
        </div>
      ) : (
        <div className="activities-grid">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="activity-card glass" onClick={() => navigate(`/activities/${activity.id}`)}>
              <div className="activity-card-header">
                <div className={`activity-type-icon ${activity.type === 'WEIGHT_TRAINING' ? 'weight' : activity.type.toLowerCase()}`}>
                   {activity.type === 'RUNNING' && '🏃‍♂️'}
                   {activity.type === 'WALKING' && '🚶'}
                   {activity.type === 'CYCLING' && '🚴'}
                   {activity.type === 'SWIMMING' && '🏊'}
                   {activity.type === 'WEIGHT_TRAINING' && '🏋️'}
                   {activity.type === 'YOGA' && '🧘'}
                   {activity.type === 'HIIT' && '⚡'}
                   {activity.type === 'CARDIO' && '🫀'}
                   {activity.type === 'OTHER' && '🎯'}
                </div>
                <div>
                  <div className="activity-card-title">{activity.type.replace('_', ' ')}</div>
                  <div className="activity-card-date">{new Date(activity.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="activity-card-stats">
                <div className="activity-stat">
                  <span className="label">Duration</span>
                  <span className="value">{activity.duration}m</span>
                </div>
                <div className="activity-stat">
                  <span className="label">Calories</span>
                  <span className="value">{activity.caloriesBurned}</span>
                </div>
              </div>
              <div className="activity-card-arrow"><ChevronRight size={20} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
