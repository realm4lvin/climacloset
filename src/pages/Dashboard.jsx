import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const CATEGORIES = [
  'Tops',
  'Bottoms',
  'Outerwear',
  'Traditional',
  'Footwear',
  'Accessories',
];

const STYLES = ['Casual', 'Classy', 'Streetwear', 'Y2K', 'Corporate', 'Native'];

const FABRIC_WEIGHTS = ['Lightweight', 'Medium', 'Heavyweight', 'Breathable'];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CATEGORY_TINTS = {
  Tops: { bg: '#E6F4E7', border: '#C6E6C8', badge: '#046307' },
  Bottoms: { bg: '#E8F0FE', border: '#C6D8FA', badge: '#1E40AF' },
  Outerwear: { bg: '#FEF3C7', border: '#FDE68A', badge: '#92400E' },
  Traditional: { bg: '#FCE7F3', border: '#FBCFE8', badge: '#9D174D' },
  Footwear: { bg: '#F3E8FF', border: '#E9D5FF', badge: '#6B21A8' },
  Accessories: { bg: '#F1F5F9', border: '#E2E8F0', badge: '#334155' },
};

export default function Dashboard({ session }) {
  const user = session?.user;

  const [activeTab, setActiveTab] = useState('wardrobe'); // 'overview' | 'wardrobe' | 'add' | 'planner' | 'account'
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedDay, setSelectedDay] = useState('Mon');

  // Wardrobe state
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Tops');
  const [styleTag, setStyleTag] = useState('Casual');
  const [fabricWeight, setFabricWeight] = useState('Lightweight');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Profile state
  const [city, setCity] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  const refreshWardrobe = async () => {
    if (!user?.id) return;
    setLoadingItems(true);

    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching wardrobe items:', error.message);
      setLoadingItems(false);
      return;
    }

    const withUrls = await Promise.all(
      (data || []).map(async (item) => {
        if (!item.image_path) return { ...item, signedUrl: null };
        const { data: urlData } = await supabase.storage
          .from('wardrobe-images')
          .createSignedUrl(item.image_path, 3600);
        return { ...item, signedUrl: urlData?.signedUrl || null };
      })
    );

    setItems(withUrls);
    setLoadingItems(false);
  };

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    const loadInitialData = async () => {
      const { data: wardrobeData, error: wardrobeError } = await supabase
        .from('wardrobe_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (cancelled) return;

      if (wardrobeError) {
        console.error('Error fetching wardrobe items:', wardrobeError.message);
      } else {
        const withUrls = await Promise.all(
          (wardrobeData || []).map(async (item) => {
            if (!item.image_path) return { ...item, signedUrl: null };
            const { data: urlData } = await supabase.storage
              .from('wardrobe-images')
              .createSignedUrl(item.image_path, 3600);
            return { ...item, signedUrl: urlData?.signedUrl || null };
          })
        );
        if (!cancelled) {
          setItems(withUrls);
        }
      }

      if (!cancelled) {
        setLoadingItems(false);
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('city, date_of_birth')
        .eq('user_id', user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError) {
        console.error('Error fetching profile:', profileError.message);
      } else if (profileData) {
        setCity(profileData.city || '');
        setDateOfBirth(profileData.date_of_birth || '');
      }
    };

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!title.trim() || !user?.id) return;

    setSubmitting(true);
    let imagePath = null;

    if (imageFile) {
      const ext = imageFile.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('wardrobe-images')
        .upload(filePath, imageFile);

      if (uploadError) {
        console.error('Error uploading image:', uploadError.message);
        setSubmitting(false);
        return;
      }
      imagePath = filePath;
    }

    const { error } = await supabase.from('wardrobe_items').insert([
      {
        user_id: user.id,
        title: title.trim(),
        category,
        style_tag: styleTag,
        fabric_weight: fabricWeight,
        image_path: imagePath,
      },
    ]);

    if (error) {
      console.error('Error adding item:', error.message);
    } else {
      setTitle('');
      setImageFile(null);
      await refreshWardrobe();
      setActiveTab('wardrobe');
    }

    setSubmitting(false);
  };

  const handleDeleteItem = async (item) => {
    if (!item?.id) return;

    if (item.image_path) {
      await supabase.storage.from('wardrobe-images').remove([item.image_path]);
    }

    const { error } = await supabase
      .from('wardrobe_items')
      .delete()
      .eq('id', item.id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting item:', error.message);
      return;
    }

    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    setSavingProfile(true);
    setProfileMessage('');

    const { error } = await supabase.from('profiles').upsert(
      {
        user_id: user.id,
        city: city.trim(),
        date_of_birth: dateOfBirth || null,
      },
      { onConflict: 'user_id' }
    );

    if (error) {
      setProfileMessage('Could not save profile. Please try again.');
      console.error('Error saving profile:', error.message);
    } else {
      setProfileMessage('Profile saved!');
    }

    setSavingProfile(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const filteredItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'wardrobe', label: 'My Wardrobe', badge: items.length },
    { id: 'add', label: 'Add a Piece' },
    { id: 'planner', label: 'Outfit Planner' },
  ];

  const pageMeta = {
    overview: {
      title: 'Overview',
      subtitle: 'A quick snapshot of your closet and weather profile.',
    },
    wardrobe: {
      title: 'My Wardrobe',
      subtitle: 'Browse, filter, and manage every piece in your digital closet.',
    },
    add: {
      title: 'Add a Piece',
      subtitle: 'Save a new item with its style, fabric weight, and optional photo.',
    },
    planner: {
      title: 'Outfit Planner',
      subtitle: 'Preview your weekly rotation matched to your city weather.',
    },
    account: {
      title: 'Account & Profile',
      subtitle: 'Keep your city and personal details updated for weather pairing.',
    },
  };

  const userInitial = (user?.email || 'U').charAt(0).toUpperCase();

  return (
    <div style={styles.shell}>
      {/* Left Sidebar */}
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.brandRow}>
            <div style={styles.brandMark}>C</div>
            <span style={styles.brandName}>Clima Closet</span>
          </div>

          <p style={styles.menuHeading}>Main menu</p>
          <nav style={styles.navList}>
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    ...styles.navButton,
                    ...(active ? styles.navButtonActive : {}),
                  }}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span
                      style={{
                        ...styles.navBadge,
                        ...(active ? styles.navBadgeActive : {}),
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <p style={{ ...styles.menuHeading, marginTop: 28 }}>Settings</p>
          <nav style={styles.navList}>
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              style={{
                ...styles.navButton,
                ...(activeTab === 'account' ? styles.navButtonActive : {}),
              }}
            >
              <span>Weather Profile</span>
            </button>
          </nav>
        </div>

        {/* Account Footer */}
        <div style={styles.accountFooter}>
          <div style={styles.accountRow}>
            <div style={styles.avatar}>{userInitial}</div>
            <div style={styles.accountInfo}>
              <div style={styles.accountEmail}>{user?.email || 'Signed in'}</div>
              <div style={styles.accountSub}>{city || 'No city set'}</div>
            </div>
          </div>
          <button type="button" onClick={handleSignOut} style={styles.signOutBtn}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main style={styles.main}>
        <header style={styles.header}>
          <div style={styles.breadcrumb}>
            <span>Clima Closet</span>
            <span style={{ color: '#A3A3A3' }}>&rsaquo;</span>
            <span style={{ color: '#111111', fontWeight: 600 }}>
              {pageMeta[activeTab]?.title}
            </span>
          </div>
          <h1 style={styles.pageTitle}>{pageMeta[activeTab]?.title}</h1>
          <p style={styles.pageSubtitle}>{pageMeta[activeTab]?.subtitle}</p>
        </header>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div style={styles.overviewGrid}>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Total Pieces</span>
              <span style={styles.statValue}>{items.length}</span>
              <span style={styles.statHint}>Saved in your private closet</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Weather City</span>
              <span style={styles.statValue}>{city || 'Not set'}</span>
              <span style={styles.statHint}>Used for outfit pairing</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Quick Action</span>
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                style={{ ...styles.primaryBtn, marginTop: 12 }}
              >
                + Add a Piece
              </button>
            </div>
          </div>
        )}

        {/* MY WARDROBE */}
        {activeTab === 'wardrobe' && (
          <section>
            <div style={styles.toolbar}>
              <div style={styles.pillStrip}>
                {['All', ...CATEGORIES].map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      style={{
                        ...styles.filterPill,
                        ...(active ? styles.filterPillActive : {}),
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                style={styles.primaryBtnCompact}
              >
                + Add Piece
              </button>
            </div>

            {loadingItems ? (
              <p style={styles.mutedText}>Loading your closet...</p>
            ) : filteredItems.length === 0 ? (
              <div style={styles.emptyCard}>
                <h3 style={styles.emptyTitle}>No pieces here yet</h3>
                <p style={styles.mutedText}>
                  {activeCategory === 'All'
                    ? 'Add your first shirt, trouser, or native wear to get started.'
                    : `You have no items under ${activeCategory} yet.`}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('add')}
                  style={{ ...styles.primaryBtnCompact, marginTop: 14 }}
                >
                  Add a Piece
                </button>
              </div>
            ) : (
              <div style={styles.cardGrid}>
                {filteredItems.map((item) => {
                  const tint = CATEGORY_TINTS[item.category] || CATEGORY_TINTS.Accessories;
                  return (
                    <article
                      key={item.id}
                      style={{
                        ...styles.itemCard,
                        backgroundColor: tint.bg,
                        borderColor: tint.border,
                      }}
                    >
                      <div style={styles.itemImageWrap}>
                        {item.signedUrl ? (
                          <img
                            src={item.signedUrl}
                            alt={item.title}
                            style={styles.itemImage}
                          />
                        ) : (
                          <div style={styles.noImage}>No photo</div>
                        )}
                      </div>
                      <div style={styles.itemBody}>
                        <div style={styles.itemHeader}>
                          <h3 style={styles.itemTitle}>{item.title}</h3>
                        </div>
                        <div style={styles.tagRow}>
                          <span
                            style={{
                              ...styles.tagPill,
                              color: tint.badge,
                              borderColor: tint.border,
                            }}
                          >
                            {item.category}
                          </span>
                          {item.style_tag && (
                            <span style={styles.tagPillNeutral}>{item.style_tag}</span>
                          )}
                          {item.fabric_weight && (
                            <span style={styles.tagPillNeutral}>{item.fabric_weight}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          style={styles.removeBtn}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ADD A PIECE */}
        {activeTab === 'add' && (
          <div style={styles.formCard}>
            <form onSubmit={handleAddItem} style={styles.form}>
              <label style={styles.label}>
                Item name
                <input
                  type="text"
                  placeholder="e.g. Olive Linen Shirt"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={styles.input}
                />
              </label>

              <div style={styles.formRow}>
                <label style={{ ...styles.label, flex: 1 }}>
                  Category
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={styles.input}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ ...styles.label, flex: 1 }}>
                  Style
                  <select
                    value={styleTag}
                    onChange={(e) => setStyleTag(e.target.value)}
                    style={styles.input}
                  >
                    {STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label style={styles.label}>
                Fabric weight
                <select
                  value={fabricWeight}
                  onChange={(e) => setFabricWeight(e.target.value)}
                  style={styles.input}
                >
                  {FABRIC_WEIGHTS.map((fw) => (
                    <option key={fw} value={fw}>
                      {fw}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.uploadBox}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                />
                {imageFile ? `Selected: ${imageFile.name}` : 'Upload photo (optional)'}
              </label>

              <button type="submit" disabled={submitting} style={styles.primaryBtn}>
                {submitting ? 'Saving...' : 'Add to Closet'}
              </button>
            </form>
          </div>
        )}

        {/* OUTFIT PLANNER (STARTER) */}
        {activeTab === 'planner' && (
          <section>
            <div style={styles.pillStrip}>
              {DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    style={{
                      ...styles.filterPill,
                      ...(active ? styles.filterPillActive : {}),
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div style={{ ...styles.emptyCard, marginTop: 20 }}>
              <h3 style={styles.emptyTitle}>{selectedDay} outfit slot</h3>
              <p style={styles.mutedText}>
                Next step: we can connect live weather for{' '}
                <strong>{city || 'your city'}</strong> to auto-suggest breathable or
                layered outfits from your closet here.
              </p>
            </div>
          </section>
        )}

        {/* ACCOUNT */}
        {activeTab === 'account' && (
          <div style={styles.formCard}>
            <form onSubmit={handleSaveProfile} style={styles.form}>
              <label style={styles.label}>
                Email
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  style={{ ...styles.input, backgroundColor: '#F3F4F6', color: '#666666' }}
                />
              </label>

              <label style={styles.label}>
                City (for weather pairing)
                <input
                  type="text"
                  placeholder="e.g. Port Harcourt, Lagos, Abuja"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  style={styles.input}
                />
              </label>

              <label style={styles.label}>
                Date of birth
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  style={styles.input}
                />
              </label>

              <button type="submit" disabled={savingProfile} style={styles.primaryBtn}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>

              {profileMessage && <p style={styles.successText}>{profileMessage}</p>}
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#F6F8F6',
    fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    color: '#111111',
  },
  sidebar: {
    width: 260,
    backgroundColor: '#FFFFFF',
    borderRight: '1px solid #EAEAEA',
    padding: '24px 18px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
    padding: '0 6px',
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#046307',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: 18,
  },
  brandName: {
    fontWeight: 800,
    fontSize: 18,
    letterSpacing: '-0.02em',
  },
  menuHeading: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: '#9CA3AF',
    margin: '0 0 8px 10px',
  },
  navList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  navButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '10px 12px',
    borderRadius: 12,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#4B5563',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'left',
  },
  navButtonActive: {
    backgroundColor: '#E6F4E7',
    color: '#046307',
  },
  navBadge: {
    fontSize: 12,
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 9999,
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
  },
  navBadgeActive: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
  },
  accountFooter: {
    borderTop: '1px solid #EAEAEA',
    paddingTop: 16,
    marginTop: 24,
  },
  accountRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    backgroundColor: '#E6F4E7',
    color: '#046307',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  accountInfo: {
    minWidth: 0,
  },
  accountEmail: {
    fontSize: 13,
    fontWeight: 600,
    color: '#111111',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  accountSub: {
    fontSize: 12,
    color: '#6B7280',
  },
  signOutBtn: {
    width: '100%',
    padding: '8px 14px',
    borderRadius: 9999,
    border: '1px solid #E2E2E2',
    backgroundColor: '#FFFFFF',
    color: '#111111',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    padding: '32px 40px',
    maxWidth: 1120,
    width: '100%',
  },
  header: {
    marginBottom: 28,
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: '#666666',
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 800,
    margin: '0 0 6px',
    letterSpacing: '-0.02em',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#666666',
    margin: 0,
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  pillStrip: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPill: {
    padding: '8px 16px',
    borderRadius: 9999,
    border: '1px solid #E2E2E2',
    backgroundColor: '#FFFFFF',
    color: '#4B5563',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  filterPillActive: {
    backgroundColor: '#046307',
    borderColor: '#046307',
    color: '#FFFFFF',
  },
  primaryBtn: {
    width: '100%',
    padding: '12px 20px',
    borderRadius: 9999,
    border: 'none',
    backgroundColor: '#046307',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  primaryBtnCompact: {
    padding: '9px 18px',
    borderRadius: 9999,
    border: 'none',
    backgroundColor: '#046307',
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 16,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EAEAEA',
    borderRadius: 16,
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: '#666666',
  },
  statValue: {
    fontSize: 26,
    fontWeight: 800,
    color: '#111111',
  },
  statHint: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 16,
  },
  itemCard: {
    borderRadius: 18,
    border: '1px solid #E2E2E2',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  itemImageWrap: {
    height: 170,
    backgroundColor: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImage: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  itemBody: {
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: 700,
    margin: 0,
  },
  tagRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagPill: {
    fontSize: 11,
    fontWeight: 700,
    padding: '3px 9px',
    borderRadius: 9999,
    backgroundColor: '#FFFFFF',
    border: '1px solid',
  },
  tagPillNeutral: {
    fontSize: 11,
    fontWeight: 600,
    padding: '3px 9px',
    borderRadius: 9999,
    backgroundColor: 'rgba(255,255,255,0.8)',
    color: '#4B5563',
  },
  removeBtn: {
    alignSelf: 'flex-start',
    padding: '6px 12px',
    borderRadius: 9999,
    border: '1px solid rgba(0,0,0,0.08)',
    backgroundColor: '#FFFFFF',
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EAEAEA',
    borderRadius: 18,
    padding: 24,
    maxWidth: 540,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  formRow: {
    display: 'flex',
    gap: 12,
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
  },
  input: {
    padding: '10px 14px',
    borderRadius: 12,
    border: '1px solid #E2E2E2',
    fontSize: 14,
    outline: 'none',
    backgroundColor: '#FFFFFF',
  },
  uploadBox: {
    border: '1px dashed #046307',
    borderRadius: 12,
    padding: '14px 16px',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 600,
    color: '#046307',
    cursor: 'pointer',
    backgroundColor: '#F6F8F6',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    border: '1px dashed #D1D5DB',
    borderRadius: 18,
    padding: 36,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 700,
    margin: '0 0 6px',
  },
  mutedText: {
    fontSize: 14,
    color: '#666666',
    margin: 0,
  },
  successText: {
    fontSize: 13,
    fontWeight: 600,
    color: '#046307',
    margin: 0,
  },
};