// App.tsx

import { useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { ConnectButton, useCurrentWallet, useDisconnectWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ProfileEditor } from './ProfileEditor';
import { ProfileView } from './ProfileView';
import { SuiNSIntegration } from './SuiNSIntegration';
import { suiService } from './suiService';
import './App.css';

interface ProfileLink {
  id: number;
  title: string;
  url: string;
  isEnabled: boolean;
}

function App() {
  const { isConnected } = useCurrentWallet();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutateAsync: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction();
  const [_loginStep, setLoginStep] = useState<'login'|'wallet'|'forgot-password'|'forgot-username'>('login');
  const [displayName, setDisplayName] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [links, setLinks] = useState<ProfileLink[]>([]);
  const [displayNameSet, setDisplayNameSet] = useState<boolean>(false);
  const [avatar, setAvatar] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState(displayName);
  const [editBio, setEditBio] = useState(bio);
  const [profileObjectId, setProfileObjectId] = useState<string | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<'profile' | 'platforms' | 'links' | 'complete'>('profile');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('Minimalist');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [platformLinks, setPlatformLinks] = useState<{[key: string]: string}>({});
  const [accountMenuOpen, setAccountMenuOpen] = useState<boolean>(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState<boolean>(false);
  const [suinsMenuOpen, setSuinsMenuOpen] = useState<boolean>(false);

  // Logout fonksiyonu
  const handleLogout = () => {
    // Wallet bağlantısını kes
    disconnect();
    // Tüm state'leri sıfırla
    setDisplayNameSet(false);
    setAccountMenuOpen(false);
    setOnboardingStep('profile');
    setDisplayName('');
    setBio('');
    setAvatar('');
    setLinks([]);
    setLoginStep('login');
  };

  // Template'e göre stil ayarları
  const getTemplateStyles = () => {
    switch(selectedTemplate) {
      case 'Minimalist':
        return {
          linkBg: '#fff',
          linkColor: '#222',
          linkRadius: '8px',
          previewBg: '#ffffff',
          previewBorder: '#000000'
        };
      case 'Modern':
        return {
          linkBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          linkColor: '#fff',
          linkRadius: '20px',
          previewBg: '#1a1a2e',
          previewBorder: '#16213e'
        };
      case 'Bold':
        return {
          linkBg: '#ff6b6b',
          linkColor: '#fff',
          linkRadius: '30px',
          previewBg: '#ffe66d',
          previewBorder: '#ff6b6b'
        };
      default:
        return {
          linkBg: '#fff',
          linkColor: '#222',
          linkRadius: '8px',
          previewBg: '#ffffff',
          previewBorder: '#000000'
        };
    }
  };

  const templateStyles = getTemplateStyles();

  // Profil objesi oluşturma fonksiyonu
  const createProfileObject = async () => {
    if (!isConnected) return;
    
    try {
      const result = await suiService.createProfile(
        displayName,
        bio,
        avatar || '',
        selectedTemplate,
        signAndExecuteTransactionBlock
      );
      
      console.log('Transaction result:', result);
      
      if (result && result.digest) {
        // Transaction başarılı, object ID'yi al
        console.log('Effects type:', typeof result.effects);
        console.log('RawEffects:', result.rawEffects);
        
        // RawEffects'ten object ID'yi bul
        if (result.rawEffects && result.rawEffects.length > 0) {
          console.log('RawEffects length:', result.rawEffects.length);
          
          // RawEffects array'inden object ID'yi çıkar
          // Sui'de genellikle created objects'lar rawEffects'te bulunur
          console.log('RawEffects first 20 elements:', result.rawEffects.slice(0, 20));
          
          // Basit yaklaşım: Transaction digest'ini kullan
          console.log('Transaction digest:', result.digest);
          console.log('Using digest as object ID for now...');
          
          // Şimdilik digest'i object ID olarak kullan
          setProfileObjectId(result.digest);
          setOnboardingStep('platforms');
        }
      } else {
        console.error('Transaction failed or returned undefined');
        alert('Transaction başarısız oldu!');
      }
    } catch (error) {
      console.error("Profil oluşturulken hata:", error);
      alert("Profil oluşturulurken hata oluştu!");
    }
  };

  // Platform seçimi toggle
  const togglePlatform = (platform: string) => {
    if (selectedPlatforms.includes(platform)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
      const newLinks = {...platformLinks};
      delete newLinks[platform];
      setPlatformLinks(newLinks);
    } else {
      if (selectedPlatforms.length < 5) {
        setSelectedPlatforms([...selectedPlatforms, platform]);
      }
    }
  };

  // Onboarding tamamlama
  const completeOnboarding = () => {
    // Platform linklerini ana links state'ine çevir
    const newLinks = Object.entries(platformLinks).map(([platform, url], index) => ({
      id: Date.now() + index,
      title: platform,
      url: url,
      isEnabled: true
    }));
    setLinks(newLinks);
    setDisplayNameSet(true);
  };


  return (
    <Router>
      <Routes>
        {/* Profil görüntüleme sayfası */}
        <Route path="/profile" element={<ProfileView />} />
        
        
        
        {/* Ana uygulama */}
        <Route path="/" element={
          <>
            {/* 1. Chaintree login ekranı - Cüzdan bağlı değilse */}
            {!isConnected && (
              <div className="login-bg">
                <div className="login-left">
                  <div className="login-logo">
                    Chaintree <span className="login-logo-star">✳</span>
                  </div>
                  <div className="login-box">
                    <div className="login-title">Welcome back</div>
                    <div className="login-sub">Log in to your Chaintree</div>
                    <button className="login-alt-btn" style={{marginBottom:'12px'}}>
                      <span style={{fontSize:'1.2rem'}}>🌐</span> Continue with Google
                    </button>
                    <button className="login-alt-btn" style={{marginBottom:'12px'}}>
                      <span style={{fontSize:'1.2rem'}}></span> Continue with Apple
                    </button>
                    <div style={{width:'100%',marginTop:'0px'}}>
                      <div style={{
                        width: '100%',
                        padding: '14px 0',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}>
                        <ConnectButton />
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{flex:1,background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',display:'flex',alignItems:'center',justifyContent:'center',position:'relative',padding:'60px 40px',overflow:'hidden'}}>
                  {/* Arka plan desenler */}
                  <div style={{position:'absolute',top:'10%',left:'10%',width:'100px',height:'100px',background:'rgba(255,255,255,0.1)',borderRadius:'50%',filter:'blur(40px)'}} />
                  <div style={{position:'absolute',bottom:'20%',right:'15%',width:'150px',height:'150px',background:'rgba(255,255,255,0.1)',borderRadius:'50%',filter:'blur(60px)'}} />
                  
                  <div style={{maxWidth:'450px',width:'100%',textAlign:'center',position:'relative',zIndex:1}}>
                    <div style={{marginBottom:'32px'}}>
                      <h2 style={{fontSize:'2.4rem',fontWeight:800,color:'#fff',marginBottom:'16px',lineHeight:'1.2'}}>Your on-chain profile</h2>
                      <p style={{fontSize:'1.15rem',color:'rgba(255,255,255,0.9)',marginBottom:'0',lineHeight:'1.6'}}>Connect your wallet and create your decentralized identity. Share your links on the blockchain.</p>
                    </div>
                    
                    <div style={{background:'rgba(255,255,255,0.95)',borderRadius:'28px',boxShadow:'0 20px 60px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1)',padding:'40px 32px',backdropFilter:'blur(20px)',transform:'translateY(0)',transition:'transform 0.3s ease'}}>
                      <div style={{width:'90px',height:'90px',background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',borderRadius:'50%',margin:'0 auto 20px',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:'2.2rem',fontWeight:800,boxShadow:'0 8px 24px rgba(102, 126, 234, 0.4)'}}>
                        CT
                      </div>
                      <h3 style={{fontSize:'1.5rem',fontWeight:700,background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:'8px'}}>@yourname</h3>
                      <p style={{fontSize:'1rem',color:'#666',marginBottom:'28px',fontWeight:500}}>Your blockchain identity</p>
                      
                      <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                        <div style={{background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',color:'#fff',borderRadius:'14px',padding:'14px',fontWeight:600,fontSize:'1rem',boxShadow:'0 4px 12px rgba(102, 126, 234, 0.3)',transition:'transform 0.2s',cursor:'pointer',textAlign:'center'}}>My Website</div>
                        <div style={{background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',color:'#fff',borderRadius:'14px',padding:'14px',fontWeight:600,fontSize:'1rem',boxShadow:'0 4px 12px rgba(102, 126, 234, 0.3)',transition:'transform 0.2s',cursor:'pointer',textAlign:'center'}}>Instagram</div>
                        <div style={{background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',color:'#fff',borderRadius:'14px',padding:'14px',fontWeight:600,fontSize:'1rem',boxShadow:'0 4px 12px rgba(102, 126, 234, 0.3)',transition:'transform 0.2s',cursor:'pointer',textAlign:'center'}}>X</div>
                      </div>
                      
                      <div style={{marginTop:'28px',paddingTop:'24px',borderTop:'1px solid #e0e0e0',display:'flex',justifyContent:'center',gap:'8px',alignItems:'center'}}>
                        <div style={{width:'8px',height:'8px',background:'#4CAF50',borderRadius:'50%',boxShadow:'0 0 8px #4CAF50'}} />
                        <span style={{fontSize:'0.85rem',color:'#666',fontWeight:500}}>Secured on Sui Blockchain</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Wallet bağlıysa */}
            {isConnected && (
              <>
                {/* 1. Profil Oluşturma Ekranı */}
                {onboardingStep === 'profile' && (
                  <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'100vh',width:'100vw',background:'#f7f7f8'}}>
                    <div style={{background:'#fff',borderRadius:'18px',boxShadow:'0 2px 12px rgba(0,0,0,0.07)',padding:'48px 32px',maxWidth:'380px',width:'100%',margin:'0 auto',display:'flex',flexDirection:'column',alignItems:'center'}}>
                      <h2 style={{fontSize:'1.8rem',fontWeight:800,color:'#222',marginBottom:'8px',textAlign:'center'}}>Create Your Profile</h2>
                      <p style={{fontSize:'1rem',color:'#666',marginBottom:'32px',textAlign:'center'}}>Set up your on-chain LinkTree profile</p>
                      
                      <label htmlFor="avatar-upload" style={{cursor:'pointer',marginBottom:'24px'}}>
                        {avatar ? (
                          <img src={avatar} alt="avatar" style={{width:90,height:90,borderRadius:'50%',objectFit:'cover'}} />
                        ) : (
                          <FaUserCircle style={{fontSize:'90px',color:'#e0e0e0'}} />
                        )}
                        <input id="avatar-upload" type="file" accept="image/*" style={{display:'none'}} onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = () => setAvatar(reader.result as string);
                            reader.readAsDataURL(file);
                          }
                        }} />
                      </label>
                      
                      <input
                        type="text"
                        placeholder="Display Name"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        style={{width:'100%',padding:'12px',fontSize:'1.1rem',borderRadius:'8px',border:`1px solid ${(displayName.trim().length > 0 && displayName.trim().length < 5) || displayName.includes(' ') ? '#ff4444' : '#ececec'}`,marginBottom:'4px',fontWeight:600,background:'#fff',color:'#222'}}
                        maxLength={32}
                      />
                      {displayName.trim().length > 0 && displayName.trim().length < 5 && (
                        <div style={{width:'100%',color:'#ff4444',fontSize:'0.85rem',marginBottom:'14px',textAlign:'center'}}>Display name must be at least 5 characters</div>
                      )}
                      {displayName.includes(' ') && (
                        <div style={{width:'100%',color:'#ff4444',fontSize:'0.85rem',marginBottom:'14px',textAlign:'center'}}>Display name cannot contain spaces</div>
                      )}
                      {(displayName.trim().length === 0 || (displayName.trim().length >= 5 && !displayName.includes(' '))) && (
                        <div style={{marginBottom:'18px'}} />
                      )}
                      
                      <textarea
                        placeholder="Bio (optional)"
                        value={bio}
                        onChange={e => setBio(e.target.value)}
                        style={{width:'100%',padding:'12px',fontSize:'1rem',borderRadius:'8px',border:'1px solid #ececec',marginBottom:'24px',resize:'none',fontFamily:'inherit',background:'#fff',color:'#222',minHeight:'80px'}}
                        maxLength={120}
                      />
                      
                      <button
                        style={{width:'100%',maxWidth:'100%',background:(displayName.trim().length >= 5 && !displayName.includes(' ')) ? '#7a31d3' : '#cccccc',color:'#fff',border:'none',borderRadius:'50px',padding:'16px 0',fontWeight:700,fontSize:'1.1rem',cursor:(displayName.trim().length >= 5 && !displayName.includes(' ')) ? 'pointer' : 'not-allowed'}}
                        disabled={displayName.trim().length < 5 || displayName.includes(' ')}
                        onClick={()=>{
                          if (displayName.trim().length < 5) {
                            alert('Display name must be at least 5 characters long (excluding spaces)!');
                            return;
                          }
                          if (displayName.includes(' ')) {
                            alert('Display name cannot contain any spaces!');
                            return;
                          }
                          createProfileObject();
                        }}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Platform Seçim Ekranı */}
                {onboardingStep === 'platforms' && (
                  <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'100vh',width:'100vw',background:'#f7f7f8',padding:'40px 20px'}}>
                    <div style={{maxWidth:'800px',width:'100%'}}>
                      <div style={{position:'relative',marginBottom:'48px'}}>
                        <button onClick={()=>setOnboardingStep('profile')} style={{position:'absolute',top:'0',left:'0',background:'none',border:'none',color:'#7a31d3',fontSize:'1.1rem',fontWeight:600,cursor:'pointer'}}>Back</button>
                        <div style={{position:'absolute',top:'0',right:'0'}}>
                          <button onClick={()=>setOnboardingStep('links')} style={{background:'none',border:'none',color:'#7a31d3',fontSize:'1.1rem',fontWeight:600,cursor:'pointer'}}>Skip</button>
                        </div>
                        <div style={{width:'100%',height:'4px',background:'#e0e0e0',borderRadius:'2px',marginBottom:'8px',marginTop:'32px'}}>
                          <div style={{width:'50%',height:'100%',background:'#7a31d3',borderRadius:'2px'}} />
                        </div>
                      </div>
                      <h1 style={{fontSize:'2.5rem',fontWeight:800,color:'#222',textAlign:'center',marginBottom:'16px'}}>Which platforms are you on?</h1>
                      <p style={{fontSize:'1.1rem',color:'#666',textAlign:'center',marginBottom:'48px'}}>Pick up to five to get started. You can update at any time.</p>
                      
                      <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:'20px',marginBottom:'48px'}}>
                        {[
                          {name: 'Instagram', icon: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png', color: '#E4405F'},
                          {name: 'WhatsApp', icon: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg', color: '#25D366'},
                          {name: 'TikTok', icon: 'https://sf-tb-sg.ibytedtos.com/obj/eden-sg/uhtyvueh7nulogpoguhm/tiktok-icon2.png', color: '#000000'},
                          {name: 'YouTube', icon: 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg', color: '#FF0000'},
                          {name: 'Website', icon: 'https://cdn-icons-png.flaticon.com/512/1006/1006771.png', color: '#4A5568'},
                          {name: 'Spotify', icon: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg', color: '#1DB954'},
                          {name: 'X', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/X_logo_2023.svg', color: '#000000'},
                          {name: 'Facebook', icon: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg', color: '#1877F2'},
                          {name: 'LinkedIn', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png', color: '#0A66C2'}
                        ].map((platform) => (
                          <div
                            key={platform.name}
                            onClick={() => togglePlatform(platform.name)}
                            style={{
                              background:'#fff',
                              border:`3px solid ${selectedPlatforms.includes(platform.name) ? '#7a31d3' : '#e0e0e0'}`,
                              borderRadius:'16px',
                              padding:'24px 16px',
                              cursor:'pointer',
                              transition:'all 0.2s',
                              textAlign:'center',
                              display:'flex',
                              flexDirection:'column',
                              alignItems:'center',
                              justifyContent:'center',
                              opacity: selectedPlatforms.length >= 5 && !selectedPlatforms.includes(platform.name) ? 0.5 : 1
                            }}
                          >
                            <img src={platform.icon} alt={platform.name} style={{width:'48px',height:'48px',marginBottom:'12px',objectFit:'contain'}} />
                            <div style={{fontSize:'1rem',fontWeight:600,color:'#222'}}>{platform.name}</div>
                          </div>
                        ))}
                      </div>
                      
                      <button
                        onClick={() => setOnboardingStep('links')}
                        style={{width:'100%',maxWidth:'600px',margin:'0 auto',display:'block',background:'#7a31d3',color:'#fff',border:'none',borderRadius:'50px',padding:'18px 0',fontWeight:700,fontSize:'1.2rem',cursor:'pointer'}}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. Link Ekleme Ekranı */}
                {onboardingStep === 'links' && (
                  <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'100vh',width:'100vw',background:'#f7f7f8',padding:'40px 20px'}}>
                    <div style={{maxWidth:'700px',width:'100%'}}>
                      <div style={{position:'relative',marginBottom:'48px'}}>
                        <button onClick={()=>setOnboardingStep('platforms')} style={{position:'absolute',top:'0',left:'0',background:'none',border:'none',color:'#7a31d3',fontSize:'1.1rem',fontWeight:600,cursor:'pointer'}}>Back</button>
                        <div style={{position:'absolute',top:'0',right:'0'}}>
                          <button onClick={()=>setOnboardingStep('complete')} style={{background:'none',border:'none',color:'#7a31d3',fontSize:'1.1rem',fontWeight:600,cursor:'pointer'}}>Skip</button>
                        </div>
                        <div style={{width:'100%',height:'4px',background:'#e0e0e0',borderRadius:'2px',marginBottom:'8px',marginTop:'32px'}}>
                          <div style={{width:'100%',height:'100%',background:'#7a31d3',borderRadius:'2px'}} />
                        </div>
                      </div>
                      <h1 style={{fontSize:'2.5rem',fontWeight:800,color:'#222',textAlign:'center',marginBottom:'16px'}}>Add your links</h1>
                      <p style={{fontSize:'1.1rem',color:'#666',textAlign:'center',marginBottom:'48px'}}>Complete the fields below to add your content to your new Linktree.</p>
                      
                      <div style={{background:'#fff',borderRadius:'16px',padding:'32px',boxShadow:'0 2px 8px rgba(0,0,0,0.05)'}}>
                        <h3 style={{fontSize:'1.2rem',fontWeight:700,color:'#222',marginBottom:'24px'}}>Your selections</h3>
                        {selectedPlatforms.length === 0 ? (
                          <p style={{color:'#666',textAlign:'center',padding:'20px'}}>No platforms selected. Go back to select platforms.</p>
                        ) : (
                          <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                            {selectedPlatforms.map((platform) => (
                              <div key={platform} style={{display:'flex',alignItems:'center',gap:'12px'}}>
                                <div style={{width:'48px',height:'48px',background:'#f0f0f0',borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',padding:'8px'}}>
                                  <img 
                                    src={
                                      platform === 'Instagram' ? 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png' :
                                      platform === 'WhatsApp' ? 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg' :
                                      platform === 'TikTok' ? 'https://sf-tb-sg.ibytedtos.com/obj/eden-sg/uhtyvueh7nulogpoguhm/tiktok-icon2.png' :
                                      platform === 'YouTube' ? 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg' :
                                      platform === 'Website' ? 'https://cdn-icons-png.flaticon.com/512/1006/1006771.png' :
                                      platform === 'Spotify' ? 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg' :
                                      platform === 'X' ? 'https://upload.wikimedia.org/wikipedia/commons/c/ce/X_logo_2023.svg' :
                                      platform === 'Facebook' ? 'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg' :
                                      'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png'
                                    }
                                    alt={platform}
                                    style={{width:'32px',height:'32px',objectFit:'contain'}}
                                  />
                                </div>
                                <input
                                  type="text"
                                  placeholder={
                                    platform === 'Instagram' ? '@username' :
                                    platform === 'WhatsApp' ? 'Phone number' :
                                    platform === 'TikTok' ? '@username' :
                                    platform === 'Website' ? 'url' :
                                    platform === 'X' ? '@username' :
                                    `${platform} url`
                                  }
                                  value={platformLinks[platform] || ''}
                                  onChange={(e) => setPlatformLinks({...platformLinks, [platform]: e.target.value})}
                                  style={{flex:1,padding:'12px',fontSize:'1rem',borderRadius:'8px',border:'1px solid #e0e0e0',background:'#fff',color:'#222'}}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => setOnboardingStep('complete')}
                        style={{width:'100%',margin:'32px auto 0',display:'block',background:'#7a31d3',color:'#fff',border:'none',borderRadius:'50px',padding:'18px 0',fontWeight:700,fontSize:'1.2rem',cursor:'pointer'}}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                )}

                {/* 4. Tamamlama Ekranı */}
                {onboardingStep === 'complete' && (
                  <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'100vh',width:'100vw',background:'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',position:'relative',overflow:'hidden'}}>
                    {/* Konfeti efekti için */}
                    <div style={{position:'absolute',top:0,left:0,right:0,bottom:0,pointerEvents:'none'}}>
                      {[...Array(50)].map((_, i) => (
                        <div
                          key={i}
                          style={{
                            position:'absolute',
                            width:'10px',
                            height:'10px',
                            background:['#ff6b6b','#4ecdc4','#ffe66d','#a8e6cf','#ffd3b6'][i % 5],
                            borderRadius:'50%',
                            top:`${Math.random() * 100}%`,
                            left:`${Math.random() * 100}%`,
                            opacity:0.7,
                            animation:'fall 3s linear infinite',
                            animationDelay:`${i * 0.1}s`
                          }}
                        />
                      ))}
                    </div>
                    
                    <div style={{maxWidth:'600px',width:'100%',textAlign:'center',padding:'40px 20px',position:'relative',zIndex:1}}>
                      <h1 style={{fontSize:'3rem',fontWeight:800,color:'#fff',marginBottom:'16px'}}>Looking good!</h1>
                      <p style={{fontSize:'1.2rem',color:'#fff',marginBottom:'48px',opacity:0.9}}>Your Linktree is off to a great start.<br/>Continue building to make it even better.</p>
                      
                      <div style={{background:'rgba(255,255,255,0.95)',borderRadius:'24px',padding:'32px',marginBottom:'32px',boxShadow:'0 20px 60px rgba(0,0,0,0.2)'}}>
                        {avatar ? (
                          <img src={avatar} alt="avatar" style={{width:100,height:100,borderRadius:'50%',objectFit:'cover',margin:'0 auto 16px'}} />
                        ) : (
                          <FaUserCircle style={{fontSize:'100px',color:'#e0e0e0',margin:'0 auto 16px'}} />
                        )}
                        <h2 style={{fontSize:'1.5rem',fontWeight:700,color:'#7a31d3',marginBottom:'8px'}}>@{displayName}</h2>
                        {bio && <p style={{color:'#666',fontSize:'1rem',marginBottom:'16px'}}>{bio}</p>}
                        <div style={{display:'flex',flexWrap:'wrap',gap:'8px',justifyContent:'center',marginTop:'16px'}}>
                          {selectedPlatforms.slice(0, 3).map((platform) => (
                            <span key={platform} style={{background:'#f0f0f0',padding:'6px 12px',borderRadius:'20px',fontSize:'0.9rem',color:'#666'}}>
                              {platform}
                            </span>
                          ))}
                          {selectedPlatforms.length > 3 && (
                            <span style={{background:'#f0f0f0',padding:'6px 12px',borderRadius:'20px',fontSize:'0.9rem',color:'#666'}}>+{selectedPlatforms.length - 3} more</span>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={completeOnboarding}
                        style={{width:'100%',background:'#fff',color:'#7a31d3',border:'none',borderRadius:'50px',padding:'18px 0',fontWeight:700,fontSize:'1.2rem',cursor:'pointer',boxShadow:'0 8px 24px rgba(0,0,0,0.15)'}}
                      >
                        Continue building this Linktree
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Wallet bağlı ve displayName ayarlandıysa admin paneli (editör) */}
            {isConnected && displayNameSet && (
              <>
                {/* Chaintree Logo - Ekranın en sol üstü */}
                <div style={{position:'fixed',top:0,left:0,padding:'20px 24px',background:'#fff',borderBottom:'1px solid #ececec',zIndex:100,width:'260px'}}>
                  <h1 style={{fontSize:'1.8rem',fontWeight:800,color:'#222',margin:0,display:'flex',alignItems:'center',gap:'8px'}}>
                    Chaintree <span style={{color:'#00c86b',fontSize:'1.8rem'}}>✳</span>
                  </h1>
                </div>
                
                <div className="app-layout" style={{paddingTop:'70px'}}>
                <aside className="sidebar">
                  {/* Profil Bölümü */}
                  <div style={{padding:'20px 24px',borderBottom:'1px solid #ececec',display:'flex',alignItems:'center',gap:'12px'}}>
                    {avatar ? (
                      <img src={avatar} alt="profile" style={{width:'40px',height:'40px',borderRadius:'50%',objectFit:'cover'}} />
                    ) : (
                      <div style={{width:'40px',height:'40px',borderRadius:'50%',background:'#7a31d3',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:'1rem'}}>
                        {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    <div style={{flex:1,overflow:'hidden'}}>
                      <div style={{fontWeight:700,fontSize:'1rem',color:'#222',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>@{displayName}</div>
                    </div>
                  </div>

                  {/* Menü Bölümü */}
                  <div style={{padding:'24px 0'}}>
                    {/* Account Menüsü */}
                    <div style={{marginBottom:'8px'}}>
                      <div 
                        onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                        style={{padding:'12px 24px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between',transition:'background 0.2s',background: accountMenuOpen ? '#f3eaff' : 'transparent'}}
                        onMouseEnter={(e) => !accountMenuOpen && (e.currentTarget.style.background = '#f9f9f9')}
                        onMouseLeave={(e) => !accountMenuOpen && (e.currentTarget.style.background = 'transparent')}
                      >
                        <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                          <span style={{fontSize:'1.2rem'}}>👤</span>
                          <span style={{fontWeight:600,fontSize:'1rem',color:'#222'}}>Account</span>
                        </div>
                        <span style={{fontSize:'0.8rem',color:'#666',transform: accountMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',transition:'transform 0.2s'}}>▼</span>
                      </div>
                      
                      {/* Account Alt Menü */}
                      {accountMenuOpen && (
                        <div style={{padding:'8px 0',background:'#f9f9f9',borderRadius:'8px',margin:'4px 16px'}}>
                          <div 
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color:'#444',fontWeight:500,transition:'background 0.2s'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            My information
                          </div>
                          <div 
                            onClick={handleLogout}
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color:'#ff4444',fontWeight:600,transition:'background 0.2s'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#ffe5e5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            Logout
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Theme Menüsü */}
                    <div style={{marginBottom:'8px'}}>
                      <div 
                        onClick={() => setThemeMenuOpen(!themeMenuOpen)}
                        style={{padding:'12px 24px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between',transition:'background 0.2s',background: themeMenuOpen ? '#f3eaff' : 'transparent'}}
                        onMouseEnter={(e) => !themeMenuOpen && (e.currentTarget.style.background = '#f9f9f9')}
                        onMouseLeave={(e) => !themeMenuOpen && (e.currentTarget.style.background = 'transparent')}
                      >
                        <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                          <span style={{fontSize:'1.2rem'}}>🎨</span>
                          <span style={{fontWeight:600,fontSize:'1rem',color:'#222'}}>Theme</span>
                        </div>
                        <span style={{fontSize:'0.8rem',color:'#666',transform: themeMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',transition:'transform 0.2s'}}>▼</span>
                      </div>
                      
                      {themeMenuOpen && (
                        <div style={{padding:'8px 0',background:'#f9f9f9',borderRadius:'8px',margin:'4px 16px'}}>
                          <div 
                            onClick={() => {
                              setSelectedTemplate('Minimalist');
                              setThemeMenuOpen(false);
                            }}
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color: selectedTemplate === 'Minimalist' ? '#7a31d3' : '#444',fontWeight: selectedTemplate === 'Minimalist' ? 700 : 500,transition:'background 0.2s',display:'flex',alignItems:'center',justifyContent:'space-between'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                              <span style={{fontSize:'1.1rem'}}>⚪</span>
                              <span>Minimalist</span>
                            </div>
                            {selectedTemplate === 'Minimalist' && <span style={{color:'#7a31d3',fontSize:'1.1rem'}}>✓</span>}
                          </div>
                          <div 
                            onClick={() => {
                              setSelectedTemplate('Modern');
                              setThemeMenuOpen(false);
                            }}
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color: selectedTemplate === 'Modern' ? '#7a31d3' : '#444',fontWeight: selectedTemplate === 'Modern' ? 700 : 500,transition:'background 0.2s',display:'flex',alignItems:'center',justifyContent:'space-between'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                              <span style={{fontSize:'1.1rem'}}>✨</span>
                              <span>Modern</span>
                            </div>
                            {selectedTemplate === 'Modern' && <span style={{color:'#7a31d3',fontSize:'1.1rem'}}>✓</span>}
                          </div>
                          <div 
                            onClick={() => {
                              setSelectedTemplate('Bold');
                              setThemeMenuOpen(false);
                            }}
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color: selectedTemplate === 'Bold' ? '#7a31d3' : '#444',fontWeight: selectedTemplate === 'Bold' ? 700 : 500,transition:'background 0.2s',display:'flex',alignItems:'center',justifyContent:'space-between'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                              <span style={{fontSize:'1.1rem'}}>🔥</span>
                              <span>Bold</span>
                            </div>
                            {selectedTemplate === 'Bold' && <span style={{color:'#7a31d3',fontSize:'1.1rem'}}>✓</span>}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shop Butonu */}
                    <div 
                      style={{padding:'12px 24px',cursor:'pointer',display:'flex',alignItems:'center',gap:'12px',transition:'background 0.2s',marginBottom:'8px'}}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9f9'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <span style={{fontSize:'1.2rem'}}>🛍️</span>
                      <span style={{fontWeight:600,fontSize:'1rem',color:'#222'}}>Shop</span>
                    </div>


                    {/* SuiNS Menüsü */}
                    <div style={{marginBottom:'8px'}}>
                      <div 
                        onClick={() => setSuinsMenuOpen(!suinsMenuOpen)}
                        style={{padding:'12px 24px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between',transition:'background 0.2s',background: suinsMenuOpen ? '#f3eaff' : 'transparent'}}
                        onMouseEnter={(e) => !suinsMenuOpen && (e.currentTarget.style.background = '#f9f9f9')}
                        onMouseLeave={(e) => !suinsMenuOpen && (e.currentTarget.style.background = 'transparent')}
                      >
                        <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                          <span style={{fontSize:'1.2rem'}}>🌐</span>
                          <span style={{fontWeight:600,fontSize:'1rem',color:'#222'}}>SuiNS</span>
                        </div>
                        <span style={{fontSize:'0.8rem',color:'#666',transform: suinsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',transition:'transform 0.2s'}}>▼</span>
                      </div>
                      
                      {suinsMenuOpen && (
                        <div style={{padding:'8px 0',background:'#f9f9f9',borderRadius:'8px',margin:'4px 16px'}}>
                          <div 
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color:'#444',fontWeight:500,transition:'background 0.2s'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            Domain Yönetimi
                          </div>
                          <div 
                            style={{padding:'10px 24px',cursor:'pointer',fontSize:'0.95rem',color:'#444',fontWeight:500,transition:'background 0.2s'}}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            Domain Bağla
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Insights Butonu */}
                    <div 
                      style={{padding:'12px 24px',cursor:'pointer',display:'flex',alignItems:'center',gap:'12px',transition:'background 0.2s'}}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9f9'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <span style={{fontSize:'1.2rem'}}>📊</span>
                      <span style={{fontWeight:600,fontSize:'1rem',color:'#222'}}>Insights</span>
                    </div>
                  </div>
                </aside>
                <main className="main-content">
                  <ProfileEditor
                    title={displayName}
                    bio={bio}
                    links={links}
                    avatar={avatar}
                    setLinks={setLinks}
                    setAvatar={setAvatar}
                    onEditProfile={()=>setModalOpen(true)}
                  />
                </main>
                <aside className="preview-area" style={{position:'relative'}}>
                  {/* URL Box - Sayfanın en üstünde sabit */}
                  <div style={{position:'fixed',top:'20px',left:'50%',transform:'translateX(-50%)',zIndex:10}}>
                    <div style={{background:'#fff',borderRadius:'20px',padding:'10px 20px',boxShadow:'0 2px 8px rgba(0,0,0,0.08)',display:'flex',alignItems:'center',gap:'12px',border:'1px solid #e0e0e0'}}>
                      <span style={{fontSize:'1rem',fontWeight:600,color:'#222'}}>chaintr.ee/{displayName || 'username'}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`chaintr.ee/${displayName}`);
                          alert('Link copied!');
                        }}
                        style={{background:'none',border:'none',cursor:'pointer',padding:'4px',display:'flex',alignItems:'center',fontSize:'1.2rem',color:'#666',transition:'transform 0.2s'}}
                        title="Copy link"
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        📤
                      </button>
                    </div>
                  </div>
                  
                  {/* Mobil Önizleme */}
                  <div className="phone-preview-placeholder" style={{background: templateStyles.previewBg, borderColor: templateStyles.previewBorder}}>
                    {avatar ? (
                      <img src={avatar} alt="avatar" style={{width:60,height:60,borderRadius:'50%',objectFit:'cover',marginBottom:10}} />
                    ) : (
                      <FaUserCircle style={{fontSize:'60px',color:'#e0e0e0',marginBottom:'10px'}} />
                    )}
                    <div
                      className="preview-username"
                      style={{fontWeight:'bold',fontSize:'1.1rem',margin:'6px 0 2px 0',color: selectedTemplate === 'Modern' || selectedTemplate === 'Bold' ? '#fff' : '#222',textAlign:'center'}}
                    >{displayName ? `@${displayName}` : '@kullaniciadiniz'}</div>
                    <div
                      style={{fontSize:'0.95rem',color: selectedTemplate === 'Modern' ? '#ccc' : selectedTemplate === 'Bold' ? '#fff' : '#888',marginBottom:'18px',textAlign:'center'}}
                    >{bio.trim() ? bio : 'Add bio'}</div>
                    <div style={{display:'flex',flexDirection:'row',justifyContent:'center',gap:'8px',marginBottom:'18px'}}>
                      <span style={{color: selectedTemplate === 'Modern' ? '#fff' : '#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-instagram" /></span>
                      <span style={{color: selectedTemplate === 'Modern' ? '#fff' : '#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-twitter" /></span>
                      <span style={{color: selectedTemplate === 'Modern' ? '#fff' : '#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-link" /></span>
                    </div>
                    <div style={{display:'flex',flexDirection:'column',gap:'14px',width:'100%',marginTop:'10px'}}>
                      {links.filter(l=>l.isEnabled).map(link=>(
                        <a key={link.id} href={link.url} target="_blank" rel="noopener" style={{
                          background: templateStyles.linkBg,
                          color: templateStyles.linkColor,
                          borderRadius: templateStyles.linkRadius,
                          padding:'10px 0',
                          textDecoration:'none',
                          fontWeight:'600',
                          boxShadow: selectedTemplate === 'Minimalist' ? '0 2px 8px rgba(0,0,0,0.1)' : '0 2px 8px rgba(122,49,211,0.08)',
                          textAlign:'center',
                          fontSize:'0.95rem',
                          letterSpacing:'0.01em',
                          transition:'background 0.18s',
                          border: selectedTemplate === 'Minimalist' ? '2px solid #222' : 'none'
                        }}>{link.title||'Link'}</a>
                      ))}
                    </div>
                  </div>
                  {modalOpen && (
                    <div style={{position:'fixed',top:0,left:0,width:'100vw',height:'100vh',background:'rgba(0,0,0,0.18)',zIndex:99,display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <div style={{background:'#fff',borderRadius:'18px',boxShadow:'0 2px 12px rgba(0,0,0,0.12)',padding:'38px 32px',maxWidth:'340px',width:'100%',display:'flex',flexDirection:'column',alignItems:'center',position:'relative'}}>
                        <div style={{fontWeight:800,fontSize:'1.2rem',marginBottom:'18px',color:'#222'}}>Title and bio</div>
                        <input
                          type="text"
                          placeholder="Title (min. 5 characters, no spaces)"
                          value={editDisplayName}
                          onChange={e=>setEditDisplayName(e.target.value)}
                          style={{width:'100%',padding:'12px',fontSize:'1.1rem',borderRadius:'8px',border:`1px solid ${(editDisplayName.trim().length > 0 && editDisplayName.trim().length < 5) || editDisplayName.includes(' ') ? '#ff4444' : '#ececec'}`,marginBottom:'4px',fontWeight:600}}
                          maxLength={30}
                        />
                        {editDisplayName.trim().length > 0 && editDisplayName.trim().length < 5 && (
                          <div style={{width:'100%',color:'#ff4444',fontSize:'0.85rem',marginBottom:'14px'}}>Title must be at least 5 characters (spaces not counted)</div>
                        )}
                        {editDisplayName.includes(' ') && (
                          <div style={{width:'100%',color:'#ff4444',fontSize:'0.85rem',marginBottom:'14px'}}>Title cannot contain spaces</div>
                        )}
                        {(editDisplayName.trim().length === 0 || (editDisplayName.trim().length >= 5 && !editDisplayName.includes(' '))) && (
                          <div style={{marginBottom:'18px'}} />
                        )}
                        <textarea
                          placeholder="Bio"
                          value={editBio}
                          onChange={e=>setEditBio(e.target.value)}
                          style={{width:'100%',padding:'12px',fontSize:'1rem',borderRadius:'8px',border:'1px solid #ececec',marginBottom:'24px',resize:'none',fontFamily:'inherit'}}
                          maxLength={160}
                        />
                        <button
                          style={{width:'100%',background:(editDisplayName.trim().length >= 5 && !editDisplayName.includes(' ')) ? '#7a31d3' : '#cccccc',color:'#fff',border:'none',borderRadius:'50px',padding:'16px 0',fontWeight:700,fontSize:'1.1rem',cursor:(editDisplayName.trim().length >= 5 && !editDisplayName.includes(' ')) ? 'pointer' : 'not-allowed',marginBottom:'8px'}}
                          disabled={editDisplayName.trim().length < 5 || editDisplayName.includes(' ')}
                          onClick={()=>{
                            if (editDisplayName.trim().length < 5) {
                              alert('Title must be at least 5 characters long (excluding spaces)!');
                              return;
                            }
                            if (editDisplayName.includes(' ')) {
                              alert('Title cannot contain any spaces!');
                              return;
                            }
                            setDisplayName(editDisplayName);
                            setBio(editBio);
                            setModalOpen(false);
                          }}
                        >
                          Save
                        </button>
                        <button
                          style={{position:'absolute',top:'18px',right:'18px',background:'none',border:'none',fontSize:'1.3rem',color:'#888',cursor:'pointer'}}
                          onClick={()=>setModalOpen(false)}
                        >×</button>
                      </div>
                    </div>
                  )}

                  {/* SuiNS Entegrasyon Modal */}
                  {suinsMenuOpen && (
                    <div style={{position:'fixed',top:0,left:0,width:'100vw',height:'100vh',background:'rgba(0,0,0,0.18)',zIndex:99,display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <div style={{background:'#fff',borderRadius:'18px',boxShadow:'0 2px 12px rgba(0,0,0,0.12)',padding:'20px',maxWidth:'600px',width:'90%',maxHeight:'80vh',overflow:'auto',position:'relative'}}>
                        <SuiNSIntegration 
                          siteObjectId={profileObjectId || undefined}
                          onDomainLinked={(domain) => {
                            console.log('Domain linked:', domain);
                            setSuinsMenuOpen(false);
                          }}
                        />
                        <button
                          style={{position:'absolute',top:'15px',right:'15px',background:'none',border:'none',fontSize:'1.5rem',color:'#888',cursor:'pointer'}}
                          onClick={()=>setSuinsMenuOpen(false)}
                        >×</button>
                      </div>
                    </div>
                  )}
                </aside>
              </div>
              </>
            )}
          </>
        } />
      </Routes>
    </Router>
  );
}

export default App;