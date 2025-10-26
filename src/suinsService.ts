// import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
// import { getFullnodeUrl } from '@mysten/sui/client';

// SuiNS entegrasyonu için servis
export class SuiNSService {
  // private _client: SuiClient;
  // private _network: string;

  constructor(_network: 'testnet' | 'mainnet' | 'devnet' | 'localnet' = 'testnet') {
    // this._client = new SuiClient({ url: getFullnodeUrl(network) });
    // this._network = network;
  }

  // SuiNS domain kayıt kontrolü
  async checkDomainAvailability(domain: string): Promise<boolean> {
    try {
      // SuiNS testnet'te domain kontrolü
      const response = await fetch(`https://testnet.suins.io/api/domains/${domain}`);
      return response.status === 404; // 404 = müsait
    } catch (error) {
      console.error('Domain kontrolü hatası:', error);
      return false;
    }
  }

  // SuiNS domain kayıt
  async registerDomain(
    domain: string,
    siteObjectId: string,
    _signAndExecuteTransactionBlock: (txb: Transaction) => Promise<any>
  ) {
    try {
      // SuiNS domain kayıt transaction'ı
      // const _txb = new Transaction();
      
      // SuiNS domain kayıt işlemi
      // Bu kısım SuiNS SDK'sı ile yapılacak
      // Şimdilik simüle ediyoruz
      
      console.log(`Domain kayıt ediliyor: ${domain} -> ${siteObjectId}`);
      
      // Gerçek implementasyon için SuiNS SDK kullanılacak
      return { success: true, domain, siteObjectId };
    } catch (error) {
      console.error('Domain kayıt hatası:', error);
      throw error;
    }
  }

  // SuiNS domain çözümleme
  async resolveDomain(domain: string): Promise<string | null> {
    try {
      // SuiNS'den domain çözümleme
      const response = await fetch(`https://testnet.suins.io/api/domains/${domain}`);
      if (response.ok) {
        const data = await response.json();
        return data.target || null;
      }
      return null;
    } catch (error) {
      console.error('Domain çözümleme hatası:', error);
      return null;
    }
  }

  // Domain'i site object'ine yönlendirme
  async linkDomainToSite(
    domain: string,
    siteObjectId: string,
    _signAndExecuteTransactionBlock: (txb: Transaction) => Promise<any>
  ) {
    try {
      // const _txb = new Transaction();
      
      // SuiNS domain'i site object'ine yönlendirme
      // Bu işlem SuiNS SDK ile yapılacak
      
      console.log(`Domain yönlendiriliyor: ${domain} -> ${siteObjectId}`);
      
      return { success: true, domain, siteObjectId };
    } catch (error) {
      console.error('Domain yönlendirme hatası:', error);
      throw error;
    }
  }

  // Kullanıcının sahip olduğu domain'leri getir
  async getUserDomains(address: string): Promise<string[]> {
    try {
      // Kullanıcının sahip olduğu SuiNS domain'leri
      const response = await fetch(`https://testnet.suins.io/api/addresses/${address}/domains`);
      if (response.ok) {
        const data = await response.json();
        return data.domains || [];
      }
      return [];
    } catch (error) {
      console.error('Kullanıcı domainleri getirme hatası:', error);
      return [];
    }
  }

  // Domain bilgilerini getir
  async getDomainInfo(domain: string) {
    try {
      const response = await fetch(`https://testnet.suins.io/api/domains/${domain}`);
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Domain bilgisi getirme hatası:', error);
      return null;
    }
  }

  // Walrus Sites ile SuiNS entegrasyonu
  async integrateWithWalrusSite(
    domain: string,
    walrusSiteId: string,
    signAndExecuteTransactionBlock: (txb: Transaction) => Promise<any>
  ) {
    try {
      // SuiNS domain'i Walrus Site'a yönlendirme
      const result = await this.linkDomainToSite(
        domain,
        walrusSiteId,
        signAndExecuteTransactionBlock
      );
      
      return result;
    } catch (error) {
      console.error('Walrus Sites entegrasyonu hatası:', error);
      throw error;
    }
  }
}

export const suinsService = new SuiNSService();
