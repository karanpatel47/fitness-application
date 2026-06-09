import React, { useState } from 'react';
import { addActivity, getActivityRecommendation } from '../services/api';
import { Activity, Flame, Clock, Heart, Route, Zap, CheckCircle2 } from 'lucide-react';

const ActivityForm = ({ onActivityAdded }) => {
    const [activity, setActivity] = useState({
        type: "RUNNING", 
        duration: '', 
        caloriesBurned: '',
        additionalMatrix: {
            intensity: 'Medium',
            heartRate: '',
            distance: ''
        }
    });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);
        
        // Validate inputs
        if (!activity.duration || !activity.caloriesBurned) {
            setError("Duration and Calories are required.");
            setLoading(false);
            return;
        }

        try {
            const payload = {
                ...activity,
                duration: parseInt(activity.duration, 10),
                caloriesBurned: parseInt(activity.caloriesBurned, 10)
            };
            
            const response = await addActivity(payload);
            const addedActivityId = response.data.id;
            
            onActivityAdded();
            setSuccessMessage("Activity logged successfully! AI is analyzing your session...");
            
            // Fetch and print the genuine AI response
            let pollCount = 0;
            const pollInterval = setInterval(async () => {
                pollCount++;
                try {
                    const recResponse = await getActivityRecommendation(addedActivityId, true);
                    if (recResponse.data) {
                        console.log('Genuine AI Response:', recResponse.data);
                        setSuccessMessage(`AI Insight: ${recResponse.data.recommdation}`);
                        clearInterval(pollInterval);
                    }
                } catch (err) {
                    if (pollCount >= 10) {
                        clearInterval(pollInterval);
                        console.log('Timeout waiting for AI recommendation');
                        setSuccessMessage("Activity logged! AI analysis taking longer than usual.");
                    }
                }
            }, 2000);
            
            // Reset form
            setActivity({ 
                type: "RUNNING", 
                duration: '', 
                caloriesBurned: '', 
                additionalMatrix: { intensity: 'Medium', heartRate: '', distance: '' } 
            });
        } catch (err) {
            console.error(err);
            setError("Failed to track activity. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const activityTypes = [
        { id: 'RUNNING', label: 'Running', icon: '🏃‍♂️' },
        { id: 'CYCLING', label: 'Cycling', icon: '🚴' },
        { id: 'WEIGHT_TRAINING', label: 'Weights', icon: '🏋️' },
        { id: 'YOGA', label: 'Yoga', icon: '🧘' },
        { id: 'SWIMMING', label: 'Swimming', icon: '🏊' },
        { id: 'HIIT', label: 'HIIT', icon: '⚡' }
    ];
    
  return (
    <div className="form-card glass fade-in">
        <h3 className="text-gradient" style={{ marginBottom: '24px', fontSize: '22px' }}>
           <Zap className="icon" size={24} /> 
           Log New Session
        </h3>
        
        {error && (
            <div className="toast error" style={{ background: 'var(--accent-danger-glow)', border: '1px solid var(--accent-danger)', padding: '12px', borderRadius: '8px', marginBottom: '20px', color: '#fca5a5' }}>
                <span>⚠️</span> {error}
            </div>
        )}

        {successMessage && (
            <div className="toast success" style={{ background: 'var(--accent-success-glow)', border: '1px solid var(--accent-success)', padding: '12px', borderRadius: '8px', marginBottom: '20px', color: '#6ee7b7', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <CheckCircle2 size={18} /> {successMessage}
            </div>
        )}

        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 600 }}>Activity Type</label>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {activityTypes.map(type => (
                        <div 
                            key={type.id}
                            onClick={() => setActivity({...activity, type: type.id})}
                            style={{
                                padding: '10px 16px',
                                borderRadius: 'var(--radius-full)',
                                background: activity.type === type.id ? 'var(--accent-primary-glow)' : 'var(--bg-secondary)',
                                border: `1px solid ${activity.type === type.id ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                                color: activity.type === type.id ? '#fff' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.2s ease',
                                fontSize: '14px'
                            }}
                        >
                            <span>{type.icon}</span> {type.label}
                        </div>
                    ))}
                    <select 
                        value={activity.type}
                        onChange={(e) => setActivity({...activity, type: e.target.value})}
                        style={{
                            padding: '10px 16px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                            outline: 'none'
                        }}
                    >
                        <option value="OTHER">Other...</option>
                        <option value="WALKING">Walking</option>
                        <option value="CARDIO">Cardio</option>
                    </select>
                </div>
            </div>

            <div className="form-grid">
                <div className="form-group">
                    <label><Clock size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '4px'}}/> Duration (min)</label>
                    <input 
                        type="number" 
                        min="1"
                        placeholder="45"
                        value={activity.duration}
                        onChange={(e) => setActivity({...activity, duration: e.target.value})}
                        style={{ fontSize: '18px', padding: '14px' }}
                    />
                </div>

                <div className="form-group">
                    <label><Flame size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '4px'}}/> Calories Burned</label>
                    <input 
                        type="number" 
                        min="1"
                        placeholder="350"
                        value={activity.caloriesBurned}
                        onChange={(e) => setActivity({...activity, caloriesBurned: e.target.value})}
                        style={{ fontSize: '18px', padding: '14px' }}
                    />
                </div>
            </div>

            <div className="form-grid" style={{ marginTop: '16px' }}>
                <div className="form-group">
                    <label><Heart size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '4px'}}/> Avg Heart Rate</label>
                    <input 
                        type="number" 
                        placeholder="120 BPM"
                        value={activity.additionalMatrix.heartRate}
                        onChange={(e) => setActivity({...activity, additionalMatrix: {...activity.additionalMatrix, heartRate: e.target.value}})}
                    />
                </div>
                
                <div className="form-group">
                    <label><Route size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '4px'}}/> Distance</label>
                    <input 
                        type="number" 
                        step="0.1"
                        placeholder="5.0 km/mi"
                        value={activity.additionalMatrix.distance}
                        onChange={(e) => setActivity({...activity, additionalMatrix: {...activity.additionalMatrix, distance: e.target.value}})}
                    />
                </div>
            </div>
            
            <div style={{ marginTop: '20px', marginBottom: '28px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Intensity Level</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['Low', 'Medium', 'High'].map(level => (
                        <div
                            key={level}
                            onClick={() => setActivity({...activity, additionalMatrix: {...activity.additionalMatrix, intensity: level}})}
                            style={{
                                flex: 1,
                                textAlign: 'center',
                                padding: '10px',
                                borderRadius: 'var(--radius-sm)',
                                background: activity.additionalMatrix.intensity === level ? 'var(--bg-elevated)' : 'var(--bg-secondary)',
                                border: `1px solid ${activity.additionalMatrix.intensity === level ? 'var(--accent-secondary)' : 'transparent'}`,
                                color: activity.additionalMatrix.intensity === level ? 'var(--accent-secondary)' : 'var(--text-muted)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 500,
                                transition: 'all 0.2s'
                            }}
                        >
                            {level}
                        </div>
                    ))}
                </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '16px' }}>
                {loading ? 'Logging Session...' : 'Save Activity'}
            </button>
        </form>
    </div>
  )
}

export default ActivityForm;