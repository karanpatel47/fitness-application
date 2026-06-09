import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getActivityDetail, getActivityRecommendation } from '../services/api';
import { ArrowLeft, Clock, Flame, Heart, Route, Activity, Sparkles, Zap, Lightbulb, ShieldCheck } from 'lucide-react';

const ActivityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let pollingTimer = null;
    let pollCount = 0;
    const MAX_POLLS = 20; 
    const POLL_INTERVAL = 3000; 

    const fetchRecommendation = async () => {
      try {
        const recResponse = await getActivityRecommendation(id, true);
        setRecommendation(recResponse.data);
        if (pollingTimer) {
          clearInterval(pollingTimer);
          pollingTimer = null;
        }
      } catch (recErr) {
        console.log(`AI recommendation not ready yet (attempt ${pollCount}/${MAX_POLLS})`, recErr);
      }
    };

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const actResponse = await getActivityDetail(id);
        setActivity(actResponse.data);
        await fetchRecommendation();
      } catch (error) {
        console.error(error);
        setError("Failed to load activity details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails().then(() => {
      setTimeout(() => {
        if (!pollingTimer) {
          pollingTimer = setInterval(() => {
            pollCount++;
            if (pollCount >= MAX_POLLS) {
              clearInterval(pollingTimer);
              pollingTimer = null;
              return;
            }
            fetchRecommendation();
          }, POLL_INTERVAL);
        }
      }, 100);
    });

    return () => {
      if (pollingTimer) {
        clearInterval(pollingTimer);
      }
    };
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading activity details & AI insights...</div>
      </div>
    );
  }

  if (error || !activity) {
    return (
       <div className="empty-state form-card glass">
          <div className="icon">⚠️</div>
          <h3>Activity Not Found</h3>
          <p>{error || "This activity could not be found."}</p>
          <button className="btn-secondary" onClick={() => navigate('/activities')} style={{ marginTop: '16px' }}>
            Back to Activities
          </button>
       </div>
    );
  }

  const { intensity, heartRate, distance } = activity.additionalMatrix || {};

  return (
    <div className="detail-page">
        <button className="back-link" onClick={() => navigate('/activities')}>
            <ArrowLeft size={16} /> Back to Activities
        </button>

        <div className="detail-header glass">
            <div className={`activity-type-icon ${activity.type === 'WEIGHT_TRAINING' ? 'weight' : activity.type.toLowerCase()}`} style={{ width: '64px', height: '64px', fontSize: '32px' }}>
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
                <h2 style={{ fontSize: '24px', fontWeight: '700', textTransform: 'capitalize' }}>
                    {activity.type.replace('_', ' ')} Session
                </h2>
                <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
                    {new Date(activity.createdAt).toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                </div>
            </div>
            {intensity && (
                <div style={{ marginLeft: 'auto', padding: '8px 16px', borderRadius: 'var(--radius-full)', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                    {intensity} Intensity
                </div>
            )}
        </div>

        <div className="detail-stats">
            <div className="detail-stat-card glass">
                <Clock size={20} style={{ color: 'var(--accent-secondary)', margin: '0 auto 8px' }} />
                <div className="stat-value">{activity.duration} <span style={{fontSize: '14px', color: 'var(--text-muted)'}}>min</span></div>
                <div className="stat-label">Duration</div>
            </div>
            <div className="detail-stat-card glass">
                <Flame size={20} style={{ color: 'var(--accent-warning)', margin: '0 auto 8px' }} />
                <div className="stat-value">{activity.caloriesBurned} <span style={{fontSize: '14px', color: 'var(--text-muted)'}}>kcal</span></div>
                <div className="stat-label">Calories</div>
            </div>
            <div className="detail-stat-card glass">
                <Activity size={20} style={{ color: 'var(--accent-primary)', margin: '0 auto 8px' }} />
                <div className="stat-value" style={{ fontSize: '18px', paddingTop: '6px' }}>{Math.round(activity.caloriesBurned / activity.duration * 10) / 10}</div>
                <div className="stat-label">Kcal / Min</div>
            </div>
            
            {heartRate && (
                <div className="detail-stat-card glass">
                    <Heart size={20} style={{ color: 'var(--accent-danger)', margin: '0 auto 8px' }} />
                    <div className="stat-value">{heartRate} <span style={{fontSize: '14px', color: 'var(--text-muted)'}}>bpm</span></div>
                    <div className="stat-label">Avg Heart Rate</div>
                </div>
            )}
            
            {distance && (
                <div className="detail-stat-card glass">
                    <Route size={20} style={{ color: 'var(--accent-success)', margin: '0 auto 8px' }} />
                    <div className="stat-value">{distance}</div>
                    <div className="stat-label">Distance</div>
                </div>
            )}
        </div>

        {recommendation ? (
            <div className="fade-in">
                <div className="section-title" style={{ marginTop: '32px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Sparkles className="text-gradient" size={24} /> AI Coach Analysis
                </div>
                
                <div className="recommendation-section glass">
                    <h3>Analysis</h3>
                    <div className="recommendation-text">{recommendation.recommdation}</div>
                </div>
                
                {(recommendation.improvements && recommendation.improvements.length > 0) && (
                    <div className="recommendation-section glass">
                        <h3><Zap size={18} style={{ color: 'var(--accent-primary)' }} /> Areas for Improvement</h3>
                        <ul className="recommendation-list">
                            {recommendation.improvements.map((improvement, index) => (
                                <li key={index}>
                                    <span className="bullet">⚡</span>
                                    <span>{improvement}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                
                {(recommendation.suggestions && recommendation.suggestions.length > 0) && (
                    <div className="recommendation-section glass">
                        <h3><Lightbulb size={18} style={{ color: 'var(--accent-warning)' }} /> Next Workout Suggestions</h3>
                        <ul className="recommendation-list">
                            {recommendation.suggestions.map((suggestion, index) => (
                                <li key={index}>
                                    <span className="bullet">💡</span>
                                    <span>{suggestion}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                
                {(recommendation.safety && recommendation.safety.length > 0) && (
                    <div className="recommendation-section glass">
                        <h3><ShieldCheck size={18} style={{ color: 'var(--accent-success)' }} /> Safety Guidelines</h3>
                        <ul className="recommendation-list">
                            {recommendation.safety.map((safety, index) => (
                                <li key={index}>
                                    <span className="bullet">🛡️</span>
                                    <span>{safety}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        ) : (
            <div className="form-card glass fade-in" style={{ textAlign: 'center', marginTop: '32px', padding: '40px' }}>
                <div className="loading-spinner" style={{ margin: '0 auto 16px', width: '30px', height: '30px' }}></div>
                <h3 style={{ justifyContent: 'center' }}>AI analyzing your session...</h3>
                <p style={{ color: 'var(--text-muted)' }}>We're generating insights and recommendations. This usually takes a few moments.</p>
                <button className="btn-secondary" onClick={() => window.location.reload()} style={{ marginTop: '20px' }}>
                    Refresh Insights
                </button>
            </div>
        )}
    </div>
  )
}

export default ActivityDetail;