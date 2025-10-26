import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { getFullnodeUrl } from '@mysten/sui/client';

const NETWORK = 'testnet';
const PACKAGE_ID = '0x1dd2aae3b001b63e7fb6910751f7d724ba2d138f1b63e272525b8c9f67a43499';

export class NameRegistryService {
  private client: SuiClient;
  private packageId: string;

  constructor(packageId: string = PACKAGE_ID) {
    this.client = new SuiClient({ url: getFullnodeUrl(NETWORK) });
    this.packageId = packageId;
  }

  // Name registry oluşturma
  async createNameRegistry(
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::create_name_registry`,
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }

  // İsim kaydetme
  async registerName(
    registryId: string,
    name: string,
    profileId: string,
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::register_name`,
      arguments: [
        txb.object(registryId),
        txb.pure.string(name),
        txb.pure.id(profileId),
      ],
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }

  // İsim çözümleme - Dynamic Fields kullanarak
  async resolveName(registryId: string, name: string) {
    try {
      // Dynamic field lookup için Sui RPC kullan
      const dynamicFields = await this.client.getDynamicFields({
        parentId: registryId,
      });

      // Name ile eşleşen field'ı bul
      const matchingField = dynamicFields.data.find(field => 
        field.name.value === name
      );

      if (matchingField) {
        // Dynamic field'ın değerini al
        const fieldObject = await this.client.getObject({
          id: matchingField.objectId,
          options: {
            showContent: true,
          },
        });

        if (fieldObject.data?.content && 'fields' in fieldObject.data.content) {
          const fields = fieldObject.data.content.fields as any;
          return fields.value || null;
        }
      }

      return null;
    } catch (error) {
      console.error('Error resolving name:', error);
      return null;
    }
  }

  // Tüm kayıtlı isimleri listele
  async getAllRegisteredNames(registryId: string) {
    try {
      const dynamicFields = await this.client.getDynamicFields({
        parentId: registryId,
      });

      return dynamicFields.data.map(field => ({
        name: field.name.value,
        objectId: field.objectId,
      }));
    } catch (error) {
      console.error('Error getting registered names:', error);
      return [];
    }
  }
}

export const nameRegistryService = new NameRegistryService();
