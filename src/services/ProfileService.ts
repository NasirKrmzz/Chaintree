import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { getFullnodeUrl } from '@mysten/sui/client';

const NETWORK = 'testnet';
const PACKAGE_ID = '0x1dd2aae3b001b63e7fb6910751f7d724ba2d138f1b63e272525b8c9f67a43499';

export class ProfileService {
  private client: SuiClient;
  private packageId: string;

  constructor(packageId: string = PACKAGE_ID) {
    this.client = new SuiClient({ url: getFullnodeUrl(NETWORK) });
    this.packageId = packageId;
  }

  // Profil oluşturma
  async createProfile(
    title: string,
    bio: string,
    avatarCid: string,
    theme: string,
    signAndExecuteTransactionBlock: any
  ) {
    try {
      const txb = new Transaction();
      
      txb.moveCall({
        target: `${this.packageId}::linktree_profile::create_profile`,
        arguments: [
          txb.pure.string(title),
          txb.pure.string(bio),
          txb.pure.string(avatarCid),
          txb.pure.string(theme),
        ],
      });

      console.log('Transaction created:', txb);
      console.log('Package ID:', this.packageId);
      
      const result = await signAndExecuteTransactionBlock({ transaction: txb });
      console.log('Transaction result:', result);
      
      // Effects'i detaylı log'la
      console.log('Effects:', result.effects);
      console.log('Effects type:', typeof result.effects);
      
      if (result.effects) {
        // Effects string ise parse et
        // let _effectsObj = result.effects;
        if (typeof result.effects === 'string') {
          try {
            // Base64 decode et
            const decoded = atob(result.effects);
            console.log('Decoded effects:', decoded);
            
            // Binary'den object'e çevir (basit yaklaşım)
            console.log('Effects string length:', result.effects.length);
            console.log('First 100 chars:', result.effects.substring(0, 100));
          } catch (e) {
            console.log('Could not decode effects string:', e);
          }
        }
        
        // RawEffects'i kontrol et
        if (result.rawEffects) {
          console.log('RawEffects:', result.rawEffects);
          console.log('RawEffects length:', result.rawEffects.length);
        }
      }
      
      return result;
    } catch (error) {
      console.error('Error creating profile:', error);
      throw error;
    }
  }

  // Profil güncelleme
  async updateProfile(
    profileId: string,
    title: string,
    bio: string,
    avatarCid: string,
    theme: string,
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::update_profile`,
      arguments: [
        txb.object(profileId),
        txb.pure.string(title),
        txb.pure.string(bio),
        txb.pure.string(avatarCid),
        txb.pure.string(theme),
      ],
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }

  // Profil bilgilerini okuma
  async getProfile(profileId: string) {
    try {
      const object = await this.client.getObject({
        id: profileId,
        options: {
          showContent: true,
          showDisplay: true,
        },
      });

      if (object.data?.content && 'fields' in object.data.content) {
        const fields = object.data.content.fields as any;
        return {
          id: profileId,
          title: fields.title,
          bio: fields.bio,
          avatar_cid: fields.avatar_cid,
          theme: fields.theme,
          links: fields.links || [],
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }

  // Kullanıcının sahip olduğu profilleri getirme
  async getUserProfiles(address: string) {
    try {
      const objects = await this.client.getOwnedObjects({
        owner: address,
        filter: {
          StructType: `${this.packageId}::linktree_profile::LinkTreeProfile`,
        },
        options: {
          showContent: true,
          showDisplay: true,
        },
      });

      return objects.data.map(obj => {
        if (obj.data?.content && 'fields' in obj.data.content) {
          const fields = obj.data.content.fields as any;
          return {
            id: obj.data.objectId,
            title: fields.title,
            bio: fields.bio,
            avatar_cid: fields.avatar_cid,
            theme: fields.theme,
            links: fields.links || [],
          };
        }
        return null;
      }).filter(Boolean);
    } catch (error) {
      console.error('Error fetching user profiles:', error);
      return [];
    }
  }
}

export const profileService = new ProfileService();
