import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';

const CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Traditional', 'Footwear', 'Accessories'];
const STYLES = ['Classy', 'Casual', 'Streetwear', 'Y2K', 'Corporate', 'Native'];
const FABRICS = ['Lightweight', 'Medium', 'Heavyweight', 'Breathable'];

export default function Dashboard({ session }) {
  const user = session.user;
  const [activeTab, setActiveTab] = useState('wardrobe');

  // Wardrobe state
  const [items, setItems] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [loadingItems, setLoadingItems] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Add item form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Tops');
  const [styleTag, setStyleTag] = useState('Casual');
  const [fabricWeight, setFabricWeight] = useState('Lightweight');
  const [photoFile, setPhotoFile] = useState(null);

  // Profile state
  const [city, setCity] = useState('');
  const [dob, setDob] = useState(user.user_metadata?.dob || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const fetchWardrobeItems = useCallback(async () => {
    setLoadingItems(true);
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching items:', error.message);
      setLoadingItems(false);
      return;
    }

    setItems(data || []);

    const paths = (data || []).map((item) => item.image_url).filter(Boolean);
    if (paths.length > 0) {
      const { data: signedData, error: signedError } = await supabase.storage
        .from('wardrobe-images')
        .createSignedUrls(paths, 3600);

      if (!signedError && signedData) {
        const urlMap = {};
        signedData.forEach((entry) => {
          if (entry.path && entry.signedUrl) {
            urlMap[entry.path] = entry.signedUrl;
          }
        });
        setImageUrls(urlMap);
      }
    }

    setLoadingItems(false);
  }, []);

  const fetchProfile = useCallback(async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setCity(data.city || '');
      if (data.date_of_birth) setDob(data.date_of_birth);
    }
  }, [user.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchWardrobeItems();
      fetchProfile();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchWardrobeItems, fetchProfile]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);

    let uploadedPath = null;


    if (photoFile) {
      const fileExt = photoFile.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('wardrobe-images')
        .upload(filePath, photoFile);

      if (uploadError) {
        alert(`Image upload failed: ${uploadError.message}`);
        setSubmitting(false);
        return;
      }
      uploadedPath = filePath;
    }

    const { error: insertError } = await supabase.from('wardrobe_items').insert({
      user_id: user.id,
      title: title.trim(),
      category,
      style_tag: styleTag,
      fabric_weight: fabricWeight,
      image_url: uploadedPath,
    });

    if (insertError) {
      alert(`Could not save item: ${insertError.message}`);
    } else {
      setTitle('');
      setPhotoFile(null);
      await fetchWardrobeItems();
    }

    setSubmitting(false);
  };

  const handleDeleteItem = async (item) => {
    if (item.image_url) {
      await supabase.storage.from('wardrobe-images').remove([item.image_url]);
    }
    const { error } = await supabase.from('wardrobe_items').delete().eq('id', item.id);
    if (error) {
      alert(error.message);
    } else {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      city: city.trim(),
      date_of_birth: dob.trim(),
    });

    if (error) {
      setProfileMsg(`Error: ${error.message}`);
    } else {
      setProfileMsg('Profile saved!');
    }
    setSavingProfile(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <span style={styles.logoIcon}>C</span>
          <span style={styles.logoText}>Clima Closet</span>
        </div>

        <nav style={styles.navTabs}>
          <button
            type="button"
            style={activeTab === 'wardrobe' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('wardrobe')}
          >
            My Wardrobe
          </button>
          <button
            type="button"
            style={activeTab === 'account' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('account')}
          >
            Account
          </button>
        </nav>

        <button type="button" style={styles.signOutBtn} onClick={handleSignOut}>
          Sign out
        </button>
      </header>

      <main style={styles.main}>
        {activeTab === 'wardrobe' ? (
          <div style={styles.grid}>
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>Add a Piece</h2>
              <p style={styles.cardSub}>Save clothes to your private digital closet.</p>

              <form onSubmit={handleAddItem} style={styles.form}>
                <input
                  type="text"
                  placeholder="Item name (e.g. Olive Linen Shirt)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={styles.input}
                  required
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={styles.input}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                <div style={styles.row2}>
                  <select
                    value={styleTag}
                    onChange={(e) => setStyleTag(e.target.value)}
                    style={styles.input}
                  >
                    {STYLES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  <select
                    value={fabricWeight}
                    onChange={(e) => setFabricWeight(e.target.value)}
                    style={styles.input}
                  >
                    {FABRICS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <label style={styles.fileLabel}>
                  <span>{photoFile ? photoFile.name : 'Upload photo (optional)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    style={{ display: 'none' }}
                  />
                </label>

                <button type="submit" disabled={submitting} style={styles.primaryBtn}>
                  {submitting ? 'Saving...' : 'Add to Closet'}
                </button>
              </form>
            </section>

            <section style={styles.closetSection}>
              <h2 style={styles.sectionTitle}>
                Your Closet ({items.length})
              </h2>

              {loadingItems ? (
                <p style={styles.muted}>Loading your wardrobe...</p>
              ) : items.length === 0 ? (
                <div style={styles.emptyState}>
                  <p style={{ fontWeight: '700', marginBottom: '6px' }}>Your closet is empty</p>
                  <p style={styles.muted}>Add your first shirt, trouser, or native wear on the left.</p>
                </div>
              ) : (
                <div style={styles.itemsGrid}>
                  {items.map((item) => (
                    <div key={item.id} style={styles.itemCard}>
                      <div style={styles.itemImgBox}>
                        {item.image_url && imageUrls[item.image_url] ? (
                          <img
                            src={imageUrls[item.image_url]}
                            alt={item.title}
                            style={styles.itemImg}
                          />
                        ) : (
                          <span style={styles.noImg}>No photo</span>
                        )}
                      </div>
                      <div style={styles.itemBody}>
                        <div style={styles.itemTitle}>{item.title}</div>
                        <div style={styles.itemMeta}>
                          {item.category} · {item.style_tag} · {item.fabric_weight}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          style={styles.deleteBtn}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <section style={{ ...styles.card, maxWidth: '520px', margin: '0 auto' }}>
            <h2 style={styles.cardTitle}>Account & Weather Profile</h2>
            <p style={styles.cardSub}>Signed in as {user.email}</p>

            <form onSubmit={handleSaveProfile} style={styles.form}>
              <label style={styles.fieldLabel}>City (for weather pairing)</label>
              <input
                type="text"
                placeholder="e.g. Port Harcourt, Lagos, Abuja"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={styles.input}
              />

              <label style={styles.fieldLabel}>Date of Birth</label>
              <input
                type="text"
                placeholder="e.g. 12 May 2005"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                style={styles.input}
              />

              <button type="submit" disabled={savingProfile} style={styles.primaryBtn}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>

              {profileMsg && (
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#046307', marginTop: '4px' }}>
                  {profileMsg}
                </p>
              )}
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#FAFAFA',
    color: '#111111',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    padding: '14px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #EAEAEA',
    flexWrap: 'wrap',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: '800',
  },
  logoText: {
    fontWeight: '800',
    fontSize: '19px',
    letterSpacing: '-0.5px',
  },
  navTabs: {
    display: 'flex',
    gap: '8px',
  },
  tab: {
    background: 'transparent',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '14px',
    color: '#666666',
    cursor: 'pointer',
  },
  tabActive: {
    backgroundColor: '#E6F4E7',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '9999px',
    fontWeight: '700',
    fontSize: '14px',
    color: '#046307',
    cursor: 'pointer',
  },
  signOutBtn: {
    background: 'transparent',
    border: '1.5px solid #D1D1D1',
    padding: '8px 18px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    color: '#111111',
  },
  main: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 24px 64px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '28px',
    alignItems: 'start',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    border: '1.5px solid #EAEAEA',
    padding: '28px',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '800',
    marginBottom: '6px',
  },
  cardSub: {
    fontSize: '14px',
    color: '#666666',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  fieldLabel: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#333333',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '12px',
    border: '1.5px solid #E2E2E2',
    fontSize: '14px',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  row2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
  },
  fileLabel: {
    display: 'block',
    padding: '12px 14px',
    borderRadius: '12px',
    border: '1.5px dashed #046307',
    backgroundColor: '#F6F8F6',
    color: '#046307',
    fontSize: '13px',
    fontWeight: '600',
    textAlign: 'center',
    cursor: 'pointer',
  },
  primaryBtn: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
    border: 'none',
    padding: '13px',
    borderRadius: '9999px',
    fontWeight: '700',
    fontSize: '14px',
    cursor: 'pointer',
    marginTop: '4px',
  },
  closetSection: {
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '800',
    marginBottom: '16px',
  },
  muted: {
    color: '#666666',
    fontSize: '14px',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    border: '1.5px dashed #D5DAD5',
    padding: '48px 24px',
    textAlign: 'center',
  },
  itemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
    gap: '16px',
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    border: '1.5px solid #EAEAEA',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  itemImgBox: {
    height: '160px',
    backgroundColor: '#F6F8F6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  itemImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImg: {
    fontSize: '12px',
    color: '#777777',
    fontWeight: '600',
  },
  itemBody: {
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  itemTitle: {
    fontSize: '15px',
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: '12px',
    color: '#666666',
  },
  deleteBtn: {
    marginTop: '6px',
    alignSelf: 'flex-start',
    background: 'none',
    border: 'none',
    color: '#DC2626',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    padding: 0,
  },
};