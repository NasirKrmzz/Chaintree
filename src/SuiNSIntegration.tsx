import { useState, useEffect } from 'react';
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { suinsService } from './suinsService';

interface SuiNSIntegrationProps {
  siteObjectId?: string;
  onDomainLinked?: (domain: string) => void;
}

export function SuiNSIntegration({ siteObjectId, onDomainLinked }: SuiNSIntegrationProps) {
  const { isConnected, currentWallet } = useCurrentWallet();
  const { mutateAsync: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction();
  
  const [domain, setDomain] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const [userDomains, setUserDomains] = useState<string[]>([]);

  // Kullanıcının domain'lerini yükle
  useEffect(() => {
    if (isConnected && currentWallet?.accounts?.[0]?.address) {
      loadUserDomains();
    }
  }, [isConnected, currentWallet]);

  const loadUserDomains = async () => {
    if (!currentWallet?.accounts?.[0]?.address) return;
    
    try {
      const domains = await suinsService.getUserDomains(currentWallet.accounts[0].address);
      setUserDomains(domains);
    } catch (error) {
      console.error('Domain\'ler yüklenirken hata:', error);
    }
  };

  const checkDomainAvailability = async () => {
    if (!domain) return;
    
    setIsChecking(true);
    try {
      const available = await suinsService.checkDomainAvailability(domain);
      setIsAvailable(available);
    } catch (error) {
      console.error('Domain kontrolü hatası:', error);
      setIsAvailable(false);
    } finally {
      setIsChecking(false);
    }
  };

  const linkDomainToSite = async () => {
    if (!siteObjectId || !domain) return;
    
    setIsLinking(true);
    try {
      await suinsService.integrateWithWalrusSite(
        domain,
        siteObjectId,
        (txb) => signAndExecuteTransactionBlock({ transaction: txb })
      );
      
      onDomainLinked?.(domain);
      alert(`Domain başarıyla bağlandı: ${domain}.trwal.app`);
    } catch (error) {
      console.error('Domain bağlama hatası:', error);
      alert('Domain bağlanırken hata oluştu!');
    } finally {
      setIsLinking(false);
    }
  };

  const linkExistingDomain = async (existingDomain: string) => {
    if (!siteObjectId) return;
    
    setIsLinking(true);
    try {
      await suinsService.integrateWithWalrusSite(
        existingDomain,
        siteObjectId,
        (txb) => signAndExecuteTransactionBlock({ transaction: txb })
      );
      
      onDomainLinked?.(existingDomain);
      alert(`Domain başarıyla bağlandı: ${existingDomain}.trwal.app`);
    } catch (error) {
      console.error('Domain bağlama hatası:', error);
      alert('Domain bağlanırken hata oluştu!');
    } finally {
      setIsLinking(false);
    }
  };

  if (!isConnected) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>SuiNS entegrasyonu için cüzdan bağlantısı gereklidir.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '20px', color: '#222' }}>SuiNS Domain Entegrasyonu</h3>
      
      {/* Yeni Domain Kayıt */}
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ marginBottom: '10px', color: '#333' }}>Yeni Domain Kayıt</h4>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="domain.sui"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
          <button
            onClick={checkDomainAvailability}
            disabled={!domain || isChecking}
            style={{
              padding: '10px 20px',
              background: '#7a31d3',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: isChecking ? 'not-allowed' : 'pointer',
              opacity: isChecking ? 0.7 : 1
            }}
          >
            {isChecking ? 'Kontrol...' : 'Kontrol Et'}
          </button>
        </div>
        
        {isAvailable !== null && (
          <div style={{ marginBottom: '10px' }}>
            {isAvailable ? (
              <span style={{ color: '#4CAF50' }}>✅ Domain müsait</span>
            ) : (
              <span style={{ color: '#f44336' }}>❌ Domain alınmış</span>
            )}
          </div>
        )}
        
        {isAvailable && (
          <button
            onClick={linkDomainToSite}
            disabled={isLinking}
            style={{
              width: '100%',
              padding: '12px',
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: isLinking ? 'not-allowed' : 'pointer',
              opacity: isLinking ? 0.7 : 1
            }}
          >
            {isLinking ? 'Bağlanıyor...' : `Domain Kaydet ve Bağla`}
          </button>
        )}
      </div>

      {/* Mevcut Domain'ler */}
      {userDomains.length > 0 && (
        <div>
          <h4 style={{ marginBottom: '10px', color: '#333' }}>Mevcut Domain'leriniz</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {userDomains.map((userDomain) => (
              <div
                key={userDomain}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  background: '#f9f9f9'
                }}
              >
                <span style={{ fontWeight: '500' }}>{userDomain}</span>
                <button
                  onClick={() => linkExistingDomain(userDomain)}
                  disabled={isLinking}
                  style={{
                    padding: '6px 12px',
                    background: '#7a31d3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: isLinking ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    opacity: isLinking ? 0.7 : 1
                  }}
                >
                  Bağla
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bilgi */}
      <div style={{ marginTop: '20px', padding: '15px', background: '#f0f8ff', borderRadius: '8px' }}>
        <h5 style={{ margin: '0 0 8px 0', color: '#1976d2' }}>SuiNS Hakkında</h5>
        <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
          SuiNS ile domain'inizi Walrus Site'a yönlendirerek kullanıcılarınızın 
          <strong> {domain || 'domain'}.trwal.app</strong> adresinden sitenize erişmesini sağlayabilirsiniz.
        </p>
      </div>
    </div>
  );
}
