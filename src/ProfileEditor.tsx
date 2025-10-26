// src/ProfileEditor.tsx (GÜNCELLENDİ)

import { FaUserCircle } from 'react-icons/fa';
import { BsTrash } from 'react-icons/bs';
import './ProfileEditor.css';

export interface ProfileLink {
  id: number;
  title: string;
  url: string;
  isEnabled: boolean;
}

interface ProfileEditorProps {
  title: string;
  bio: string;
  links: ProfileLink[];
  avatar: string;
  setLinks: React.Dispatch<React.SetStateAction<ProfileLink[]>>;
  setAvatar: React.Dispatch<React.SetStateAction<string>>;
  onEditProfile: () => void; // Yeni prop: Profil düzenleme fonksiyonu
}

export function ProfileEditor({ title, bio, links, avatar, setLinks, setAvatar, onEditProfile }: ProfileEditorProps) {
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Fonksiyonlar (Değişiklik yok, aynı mantık) ---
  const handleAddLink = () => {
    const newLink: ProfileLink = {
      id: Date.now(),
      title: '',
      url: '',
      isEnabled: true,
    };
    setLinks([...links, newLink]);
  };

  const handleUpdateLink = (
    id: number,
    field: 'title' | 'url' | 'isEnabled',
    value: string | boolean
  ) => {
    setLinks(
      links.map(link =>
        link.id === id ? { ...link, [field]: value } : link
      )
    );
  };

  const handleDeleteLink = (id: number) => {
    setLinks(links.filter(link => link.id !== id));
  };

  // Sürükle-bırak için
  const handleMoveLink = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= links.length) return;
    const updated = [...links];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setLinks(updated);
  };

  return (
    <div className="editor-container" style={{paddingTop:'100px'}}>
      <div className="profile-section">
        <label htmlFor="avatar-upload" style={{cursor:'pointer'}}>
          {avatar ? (
            <img src={avatar} alt="avatar" style={{width:90,height:90,borderRadius:'50%',objectFit:'cover',marginBottom:8}} />
          ) : (
            <FaUserCircle style={{fontSize:'90px',color:'#e0e0e0',marginBottom:'8px'}} />
          )}
          <input id="avatar-upload" type="file" accept="image/*" style={{display:'none'}} onChange={handleAvatarChange} />
        </label>
        <input
          type="text"
          placeholder="@kullaniciadiniz"
          value={title}
          readOnly
          className="title-input"
          style={{color:'#222',fontWeight:700,cursor:'pointer'}}
          onClick={onEditProfile}
        />
        <textarea
          placeholder="Add bio"
          value={bio}
          readOnly
          className="bio-textarea"
          style={{cursor:'pointer'}}
          onClick={onEditProfile}
        />
        <div style={{display:'flex',flexDirection:'row',justifyContent:'center',gap:'8px',margin:'10px 0'}}>
          <span style={{color:'#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-instagram" /></span>
          <span style={{color:'#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-twitter" /></span>
          <span style={{color:'#7a31d3',fontSize:'1.2rem'}}><i className="fa fa-link" /></span>
        </div>
      </div>
      <button onClick={handleAddLink} className="add-link-btn">
        + Add
      </button>
      <div className="link-list">
        {links.map((link: ProfileLink, idx) => (
          <div key={link.id} className="link-card">
            <div className="link-card-content">
              <span className="drag-handle">
                <button style={{background:'none',border:'none',cursor:'pointer',color:'#aaa',fontSize:'1.1rem',marginLeft:'2px'}} onClick={()=>handleMoveLink(idx, idx-1)} title="Yukarı Taşı">▲</button>
                <button style={{background:'none',border:'none',cursor:'pointer',color:'#aaa',fontSize:'1.1rem',marginLeft:'2px'}} onClick={()=>handleMoveLink(idx, idx+1)} title="Aşağı Taşı">▼</button>
              </span>
              <div className="link-inputs">
                <input
                  type="text"
                  placeholder="Title"
                  value={link.title}
                  onChange={(e) =>
                    handleUpdateLink(link.id, 'title', e.target.value)
                  }
                />
                <input
                  type="text"
                  placeholder="URL (https://...)"
                  value={link.url}
                  onChange={(e) =>
                    handleUpdateLink(link.id, 'url', e.target.value)
                  }
                />
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={link.isEnabled}
                  onChange={(e) =>
                    handleUpdateLink(link.id, 'isEnabled', e.target.checked)
                  }
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="link-card-footer">
              <button
                onClick={() => handleDeleteLink(link.id)}
                className="trash-btn"
              >
                <BsTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}