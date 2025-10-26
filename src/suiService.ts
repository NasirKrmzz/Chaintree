// Ana SuiService - Tüm servisleri birleştirir
import { profileService } from './services/ProfileService';
import { linkService } from './services/LinkService';
import { nameRegistryService } from './services/NameRegistryService';

export class SuiService {
  // Profil işlemleri
  async createProfile(
    title: string,
    bio: string,
    avatarCid: string,
    theme: string,
    signAndExecuteTransactionBlock: any
  ) {
    return await profileService.createProfile(
      title,
      bio,
      avatarCid,
      theme,
      signAndExecuteTransactionBlock
    );
  }

  async updateProfile(
    profileId: string,
    title: string,
    bio: string,
    avatarCid: string,
    theme: string,
    signAndExecuteTransactionBlock: any
  ) {
    return await profileService.updateProfile(
      profileId,
      title,
      bio,
      avatarCid,
      theme,
      signAndExecuteTransactionBlock
    );
  }

  async getProfile(profileId: string) {
    return await profileService.getProfile(profileId);
  }

  async getUserProfiles(address: string) {
    return await profileService.getUserProfiles(address);
  }

  // Link işlemleri
  async addLink(
    profileId: string,
    title: string,
    url: string,
    signAndExecuteTransactionBlock: any
  ) {
    return await linkService.addLink(
      profileId,
      title,
      url,
      signAndExecuteTransactionBlock
    );
  }

  async removeLink(
    profileId: string,
    index: number,
    signAndExecuteTransactionBlock: any
  ) {
    return await linkService.removeLink(
      profileId,
      index,
      signAndExecuteTransactionBlock
    );
  }

  async updateLink(
    profileId: string,
    index: number,
    title: string,
    url: string,
    signAndExecuteTransactionBlock: any
  ) {
    return await linkService.updateLink(
      profileId,
      index,
      title,
      url,
      signAndExecuteTransactionBlock
    );
  }

  // Name Registry işlemleri
  async createNameRegistry(signAndExecuteTransactionBlock: any) {
    return await nameRegistryService.createNameRegistry(signAndExecuteTransactionBlock);
  }

  async registerName(
    registryId: string,
    name: string,
    profileId: string,
    signAndExecuteTransactionBlock: any
  ) {
    return await nameRegistryService.registerName(
      registryId,
      name,
      profileId,
      signAndExecuteTransactionBlock
    );
  }

  async resolveName(registryId: string, name: string) {
    return await nameRegistryService.resolveName(registryId, name);
  }

  async getAllRegisteredNames(registryId: string) {
    return await nameRegistryService.getAllRegisteredNames(registryId);
  }
}

export const suiService = new SuiService();