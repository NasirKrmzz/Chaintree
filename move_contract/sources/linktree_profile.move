module chaintree::linktree_profile {
    use std::string::String;
    use std::option;
    use sui::object;
    use sui::transfer;
    use sui::tx_context;
    use sui::table::{Self, Table};

    public struct Link has copy, drop, store {
        title: String,
        url: String,
    }

    public struct LinkTreeProfile has key, store {
        id: UID,
        title: String,
        bio: String,
        avatar_cid: String,
        links: vector<Link>,
        theme: String,
    }

    // Dynamic field mapping için global state
    public struct NameRegistry has key, store {
        id: UID,
        name_to_profile: Table<String, ID>,
    }

    // Profil oluşturma fonksiyonu
    public entry fun create_profile(
        title: String,
        bio: String,
        avatar_cid: String,
        theme: String,
        ctx: &mut TxContext
    ) {
        let profile = LinkTreeProfile {
            id: object::new(ctx),
            title,
            bio,
            avatar_cid,
            links: vector[],
            theme,
        };
        transfer::public_transfer(profile, tx_context::sender(ctx))
    }

    // Profil güncelleme fonksiyonu
    public entry fun update_profile(
        profile: &mut LinkTreeProfile,
        title: String,
        bio: String,
        avatar_cid: String,
        theme: String,
    ) {
        profile.title = title;
        profile.bio = bio;
        profile.avatar_cid = avatar_cid;
        profile.theme = theme;
    }

    // Link ekleme fonksiyonu
    public entry fun add_link(
        profile: &mut LinkTreeProfile,
        title: String,
        url: String,
    ) {
        let link = Link { title, url };
        profile.links.push_back(link);
    }

    // Link silme fonksiyonu
    public entry fun remove_link(
        profile: &mut LinkTreeProfile,
        index: u64,
    ) {
        assert!(index < profile.links.length(), 0);
        profile.links.remove(index);
    }

    // Link güncelleme fonksiyonu
    public entry fun update_link(
        profile: &mut LinkTreeProfile,
        index: u64,
        title: String,
        url: String,
    ) {
        assert!(index < profile.links.length(), 0);
        // Index assignment desteklenmediği için remove ve push_back kullanıyoruz
        let _old_link = profile.links.remove(index);
        let new_link = Link { title, url };
        profile.links.insert(new_link, index);
    }

    // Name registry oluşturma - Global registry
    public entry fun create_name_registry(ctx: &mut TxContext) {
        let registry = NameRegistry {
            id: object::new(ctx),
            name_to_profile: table::new(ctx),
        };
        transfer::public_transfer(registry, tx_context::sender(ctx));
    }

    // İsim kaydetme fonksiyonu
    public entry fun register_name(
        registry: &mut NameRegistry,
        name: String,
        profile_id: ID,
    ) {
        table::add(&mut registry.name_to_profile, name, profile_id);
    }

    // İsim çözümleme fonksiyonu
    public fun resolve_name(registry: &NameRegistry, name: String): Option<ID> {
        if (table::contains(&registry.name_to_profile, name)) {
            let profile_id = *table::borrow(&registry.name_to_profile, name);
            option::some(profile_id)
        } else {
            option::none()
        }
    }

    // Get fonksiyonları
    public fun get_title(profile: &LinkTreeProfile): &String {
        &profile.title
    }

    public fun get_bio(profile: &LinkTreeProfile): &String {
        &profile.bio
    }

    public fun get_avatar_cid(profile: &LinkTreeProfile): &String {
        &profile.avatar_cid
    }

    public fun get_links(profile: &LinkTreeProfile): &vector<Link> {
        &profile.links
    }

    public fun get_theme(profile: &LinkTreeProfile): &String {
        &profile.theme
    }

    public fun get_profile_id(profile: &LinkTreeProfile): ID {
        object::id(profile)
    }

    // Flatland yaklaşımı için - Profil sahipliği kontrolü
    public fun is_profile_owner(profile: &LinkTreeProfile, owner: address): bool {
        object::uid_to_address(&profile.id) == owner
    }

    // Profil silme fonksiyonu (sadece sahip)
    public entry fun delete_profile(
        profile: LinkTreeProfile,
        _ctx: &mut TxContext
    ) {
        let LinkTreeProfile { id, title: _, bio: _, avatar_cid: _, links: _, theme: _ } = profile;
        object::delete(id);
    }

    // Link sayısı getter
    public fun get_links_count(profile: &LinkTreeProfile): u64 {
        profile.links.length()
    }

    // Profil var mı kontrolü
    public fun profile_exists(_profile: &LinkTreeProfile): bool {
        true // Bu fonksiyon profil referansı varsa true döner
    }
}