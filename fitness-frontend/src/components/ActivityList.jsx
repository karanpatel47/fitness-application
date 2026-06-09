import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActivities } from '../services/api';
import ActivityForm from './ActivityForm';
import { ChevronRight, Target } from 'lucide-react';

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await getActivities();
      // Sort activities by newest first
      const sorted = (response.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setActivities(sorted);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const handleActivityAdded = () => {
    fetchActivities();
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="text-gradient">Activities</h2>
        <p>Log and review your workout history</p>
      </div>

      <ActivityForm onActivityAdded={handleActivityAdded} />

      <div className="section-title">
        Your Activity History
        {activities.length > 0 && <span className="count">{activities.length} total</span>}
      </div>

      {loading ? (
        <div className="activities-grid">
           {[1, 2, 3].map(i => (
              <div key={i} className="activity-card glass skeleton" style={{ height: '140px' }}></div>
           ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="empty-state form-card glass">
          <div className="icon"><Target size={48} className="text-gradient" /></div>
          <h3>No activity history</h3>
          <p>Your logged workouts will appear here.</p>
        </div>
      ) : (
        <div className="activities-grid">
          {activities.map((activity) => (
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
                  <span className="value">{activity.duration} <span style={{fontSize: '12px', color: 'var(--text-muted)'}}>min</span></span>
                </div>
                <div className="activity-stat">
                  <span className="label">Calories</span>
                  <span className="value">{activity.caloriesBurned} <span style={{fontSize: '12px', color: 'var(--text-muted)'}}>kcal</span></span>
                </div>
              </div>
              
              <div className="activity-card-arrow"><ChevronRight size={20} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ActivityList;