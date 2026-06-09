import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../services/api';
import { User, Medal, Trophy, Star, Target, Calendar, Flame } from 'lucide-react';

const Profile = () => {
  const { user, userId } = useSelector((state) => state.auth);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (userId) {
           const response = await getUserProfile(userId);
           setProfileData(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch backend profile details", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [userId]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="text-gradient">Your Profile</h2>
        <p>Manage your account settings and achievements</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <div className="profile-card glass" style={{ width: '100%', maxWidth: 'none', margin: 0 }}>
          <div className="profile-avatar">
            {user?.given_name ? user.given_name[0] : user?.email ? user.email[0].toUpperCase() : 'U'}
          </div>
          <h3 className="profile-name">{user?.given_name} {user?.family_name}</h3>
          <p className="profile-email">{user?.email}</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', margin: '30px 0' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-warning-glow)', color: 'var(--accent-warning)', margin: '0 auto 10px' }}>
                <Flame size={28} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>12</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Day Streak</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-primary-glow)', color: 'var(--accent-primary)', margin: '0 auto 10px' }}>
                <Trophy size={28} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>4</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Milestones</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-success-glow)', color: 'var(--accent-success)', margin: '0 auto 10px' }}>
                <Medal size={28} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>Gold</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>League</div>
            </div>
          </div>

          {profileData && (
             <div className="profile-info-grid">
                <div className="profile-info-item glass" style={{ background: 'var(--bg-card)' }}>
                  <div className="label">Database ID</div>
                  <div className="value" style={{ fontSize: '12px', wordBreak: 'break-all'}}>{profileData.id}</div>
                </div>
                <div className="profile-info-item glass" style={{ background: 'var(--bg-card)' }}>
                  <div className="label">Keycloak ID</div>
                  <div className="value" style={{ fontSize: '12px', wordBreak: 'break-all'}}>{profileData.keycloakId}</div>
                </div>
                <div className="profile-info-item glass" style={{ background: 'var(--bg-card)' }}>
                  <div className="label">Joined Date</div>
                  <div className="value">{new Date(profileData.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="profile-info-item glass" style={{ background: 'var(--bg-card)' }}>
                  <div className="label">Last Updated</div>
                  <div className="value">{new Date(profileData.updatedAt).toLocaleDateString()}</div>
                </div>
             </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="form-card glass">
            <h3><Target size={20} className="text-gradient" style={{ marginRight: '8px' }}/> Weekly Goal</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Burn 2,500 Calories</span>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-primary)' }}>65%</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: '65%', height: '100%', background: 'var(--gradient-primary)', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '24px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>4 Workouts</span>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-secondary)' }}>2/4</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: '50%', height: '100%', background: 'var(--gradient-success)', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="form-card glass">
            <h3><Star size={20} className="text-gradient" style={{ marginRight: '8px' }}/> Recent Badges</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '20px' }}>
              <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏃</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Runner</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>10k total</div>
              </div>
              <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔥</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Burner</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>500 cal</div>
              </div>
              <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', opacity: 0.5 }}>
                <div style={{ fontSize: '32px', marginBottom: '8px', filter: 'grayscale(1)' }}>🏋️</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Lifter</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Locked</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
