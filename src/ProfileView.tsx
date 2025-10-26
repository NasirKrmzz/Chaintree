// ProfileView.tsx - Zincir üstü profil görüntüleme sayfası

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import { suiService } from './suiService';

interface ProfileLink {
  title: string;
  url: string;
}

interface ProfileData {
  id: string;
  title: string;
  bio: string;
  avatar_cid: string;
  theme: string;
  links: ProfileLink[];
}

export function ProfileView() {
  const [searchParams] = useSearchParams();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Object ID'yi URL parametrelerinden al
  const objectId = searchParams.get('objectId') || searchParams.get('id');

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!objectId) {
        setError('Profil bulunamadı: Geçersiz object ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Gerçek Sui blockchain'den profil verilerini çek
        const profile = await suiService.getProfile(objectId);
        
        if (profile) {
          setProfileData(profile);
        } else {
          setError('Profil bulunamadı');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Profil verisi çekilirken hata oluştu:', err);
        setError('Profil verisi yüklenirken hata oluştu');
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [objectId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Profil yükleniyor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ color: 'red' }}>{error}</div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Profil bulunamadı</div>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: '#f8f9fa'
    }}>
      <div style={{ 
        background: 'white', 
        borderRadius: '16px', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        padding: '40px',
        maxWidth: '400px',
        width: '100%',
        textAlign: 'center'
      }}>
        {profileData.avatar_cid ? (
          <img 
            src={profileData.avatar_cid} 
            alt="avatar" 
            style={{ 
              width: 100, 
              height: 100, 
              borderRadius: '50%', 
              objectFit: 'cover', 
              marginBottom: 16 
            }} 
          />
        ) : (
          <FaUserCircle style={{ fontSize: '100px', color: '#e0e0e0', marginBottom: '16px' }} />
        )}
        
        <h1 style={{ 
          fontWeight: 'bold', 
          fontSize: '1.5rem', 
          margin: '12px 0 8px 0', 
          color: '#222' 
        }}>
          @{profileData.title}
        </h1>
        
        <p style={{ 
          fontSize: '1rem', 
          color: '#666', 
          marginBottom: '24px',
          lineHeight: '1.5'
        }}>
          {profileData.bio}
        </p>
        
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '12px',
          width: '100%'
        }}>
          {profileData.links.map((link, index) => (
            <a 
              key={index}
              href={link.url} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                background: '#7a31d3',
                color: '#fff',
                borderRadius: '12px',
                padding: '12px 0',
                textDecoration: 'none',
                fontWeight: '600',
                boxShadow: '0 2px 8px rgba(122,49,211,0.08)',
                textAlign: 'center',
                fontSize: '1rem',
                transition: 'background 0.18s',
                border: 'none'
              }}
            >
              {link.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}