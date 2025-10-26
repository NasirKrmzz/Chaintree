// import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
// import { getFullnodeUrl } from '@mysten/sui/client';

// const NETWORK = 'testnet';
const PACKAGE_ID = '0x1dd2aae3b001b63e7fb6910751f7d724ba2d138f1b63e272525b8c9f67a43499';

export class LinkService {
  // private _client: SuiClient;
  private packageId: string;

  constructor(packageId: string = PACKAGE_ID) {
    // this._client = new SuiClient({ url: getFullnodeUrl(NETWORK) });
    this.packageId = packageId;
  }

  // Link ekleme
  async addLink(
    profileId: string,
    title: string,
    url: string,
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::add_link`,
      arguments: [
        txb.object(profileId),
        txb.pure.string(title),
        txb.pure.string(url),
      ],
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }

  // Link silme
  async removeLink(
    profileId: string,
    index: number,
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::remove_link`,
      arguments: [
        txb.object(profileId),
        txb.pure.u64(index),
      ],
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }

  // Link güncelleme
  async updateLink(
    profileId: string,
    index: number,
    title: string,
    url: string,
    signAndExecuteTransactionBlock: any
  ) {
    const txb = new Transaction();
    
    txb.moveCall({
      target: `${this.packageId}::linktree_profile::update_link`,
      arguments: [
        txb.object(profileId),
        txb.pure.u64(index),
        txb.pure.string(title),
        txb.pure.string(url),
      ],
    });

    return await signAndExecuteTransactionBlock({ transaction: txb });
  }
}

export const linkService = new LinkService();
