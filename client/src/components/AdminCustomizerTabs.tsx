import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Type,
  Upload,
  UtensilsCrossed,
  Video,
} from 'lucide-react';
import { api } from '../api';
import type { GalleryItem, MenuItem } from '../types';

const DEFAULT_THEME = {
  theme_bg_primary: '#F7F0E3',
  theme_bg_deep: '#FBF6EC',
  theme_gold_primary: '#e6c47b',
  theme_gold_secondary: '#c99a49',
  theme_text_ivory: '#faf5eb',
};

const MENU_CATEGORIES = [
  'Starters',
  'Soups',
  'Korean & Japanese',
  'Thai Cuisine',
  'Continental Cuisine',
  'Chinese Cuisine',
  'Kabab & Fast Food',
  'Set Menus & Combos',
  'Desserts & Beverages',
];

export function AdminSiteCustomizerTab({
  password,
  settingsForm,
  setSettingsForm,
  onSaved,
}: {
  password: string;
  settingsForm: Record<string, string>;
  setSettingsForm: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSaved: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api.adminSaveSettings(password, settingsForm);
      await onSaved();
      setMsg('All brand details, copy, and colors updated live!');
    } finally {
      setSaving(false);
    }
  };

  const resetColors = () => {
    setSettingsForm((s) => ({ ...s, ...DEFAULT_THEME }));
  };

  const field = (label: string, key: string, placeholder = '', multiline = false) => (
    <div>
      <label className="block text-xs text-[#2B050B]/70 mb-1">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={settingsForm[key] ?? ''}
          onChange={(e) => setSettingsForm((s) => ({ ...s, [key]: e.target.value }))}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
        />
      ) : (
        <input
          type="text"
          value={settingsForm[key] ?? ''}
          onChange={(e) => setSettingsForm((s) => ({ ...s, [key]: e.target.value }))}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
        />
      )}
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Colors */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6C47B]/20 pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#9A6B1F]" />
            <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
              Theme &amp; Brand Colors
            </h2>
          </div>
          <button
            type="button"
            onClick={resetColors}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium liquid-glass-btn text-[#9A6B1F]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Maroon &amp; Gold
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Primary Accent Bg', key: 'theme_bg_primary', fallback: '#F7F0E3' },
            { label: 'Deep Canvas Bg', key: 'theme_bg_deep', fallback: '#FBF6EC' },
            { label: 'Primary Gold', key: 'theme_gold_primary', fallback: '#e6c47b' },
            { label: 'Secondary Gold', key: 'theme_gold_secondary', fallback: '#c99a49' },
            { label: 'Ivory Text', key: 'theme_text_ivory', fallback: '#faf5eb' },
          ].map((c) => {
            const val = settingsForm[c.key] || c.fallback;
            return (
              <div key={c.key} className="glass-panel-light rounded-2xl p-3 space-y-2">
                <p className="text-xs text-[#2B050B]/80 font-medium">{c.label}</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, [c.key]: e.target.value }))}
                    className="h-9 w-11 rounded-lg bg-transparent border border-[#E6C47B]/30 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, [c.key]: e.target.value }))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#F7F0E3]/80 border border-[#E6C47B]/20 text-xs font-mono text-[#2B050B]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Names, Hours, Address, VAT */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
          <Type className="w-5 h-5 text-[#9A6B1F]" />
          <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
            Restaurant Names, Contact &amp; Billing
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {field('Full Restaurant Name', 'restaurant_name')}
          {field('Navbar Short Name', 'brand_short_name')}
          {field('Secondary / Bengali Name', 'bengali_name')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Tagline', 'tagline')}
          {field('Opening Hours', 'opening_hours')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Address', 'address')}
          {field('Policies (comma-separated)', 'policies')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {field('Hotlines (comma-separated)', 'hotlines')}
          {field('Primary Email', 'email')}
          {field('Managing Director', 'managing_director')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Primary WhatsApp Order Number', 'whatsapp_number', '+8801348285961')}
          {field('Additional WhatsApp Support Numbers (comma-separated)', 'whatsapp_support_numbers', '+8801348285961, +8801711464311')}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {field('Management Phones', 'management_phones')}
          {field('Management Email', 'management_email')}
          {field('VAT (%)', 'vat_rate')}
          {field('Service Charge (%)', 'service_charge_rate')}
        </div>
      </div>

      {/* Hero & About Copy */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#9A6B1F] border-b border-[#E6C47B]/20 pb-3">
          Homepage &amp; About Text
        </h2>
        {field('Hero Top Pill Badge', 'hero_badge')}
        {field('Announcement Bar Text (empty = hidden)', 'announcement_text')}
        {field('Delivery Zones JSON [{name,fee,keywords}] (fees 0 = free)', 'delivery_zones', '', true)}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {field('Announcement Link URL', 'announcement_url')}
          {field('Announcement Start (YYYY-MM-DD)', 'announcement_start')}
          {field('Announcement End (YYYY-MM-DD)', 'announcement_end')}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {field('Hero Title Part 1', 'hero_title')}
          {field('Hero Gold Highlight', 'hero_highlight')}
          {field('Hero Title Suffix', 'hero_suffix')}
        </div>
        {field('Hero Subtitle Description', 'hero_description', '', true)}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('About Story Paragraph 1', 'about_story_1', '', true)}
          {field('About Story Paragraph 2', 'about_story_2', '', true)}
        </div>
      </div>

      {/* Browser Page Title, Meta Description & Social Share SEO */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#9A6B1F] border-b border-[#E6C47B]/20 pb-3">
          Browser Title, SEO &amp; Social Share Preview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field(
            'Browser Tab Title (page title)',
            'site_title',
            'Six Seasons Restaurant | Dhanmondi, Dhaka — Fresh Food & Quality Service'
          )}
          {field(
            'Social Share Preview Image URL (og:image)',
            'og_image_url',
            '/media/gallery/099A9280.jpg'
          )}
        </div>
        {field(
          'Meta & WhatsApp/Facebook Share Description',
          'site_description',
          'Six Seasons Restaurant — Multi-Cuisine Dining in Dhanmondi, Dhaka',
          true
        )}
      </div>

      {msg && (
        <div className="flex items-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-2.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <button type="submit" disabled={saving} className="px-7 py-3.5 rounded-xl text-sm font-semibold gold-btn">
        {saving ? 'Saving Site Customizations...' : 'Save All Site Customizations'}
      </button>
    </form>
  );
}

export function AdminMediaManagerTab({
  password,
  settingsForm,
  setSettingsForm,
  galleryItems,
  onReload,
}: {
  password: string;
  settingsForm: Record<string, string>;
  setSettingsForm: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  galleryItems: GalleryItem[];
  onReload: () => Promise<void>;
}) {
  const [busyKey, setBusyKey] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // New Gallery Photo State
  const [gTitle, setGTitle] = useState('');
  const [gCat, setGCat] = useState('Opening Day');
  const [gCaption, setGCaption] = useState('');
  const [gFile, setGFile] = useState<File | null>(null);

  const handleUploadSettingAsset = async (
    settingKey: string,
    file: File | null,
    label: string
  ) => {
    if (!file) return;
    setBusyKey(settingKey);
    setStatusMsg('');
    try {
      const fd = new FormData();
      fd.append('settingKey', settingKey);
      fd.append('file', file);
      const res = await api.adminUploadAsset(password, fd);
      setSettingsForm((s) => ({ ...s, [settingKey]: res.url }));
      await onReload();
      setStatusMsg(`${label} updated live!`);
    } finally {
      setBusyKey('');
    }
  };

  const handleClearFavicon = async () => {
    setBusyKey('favicon_url');
    await api.adminSaveSettings(password, { favicon_url: '' });
    setSettingsForm((s) => ({ ...s, favicon_url: '' }));
    await onReload();
    setBusyKey('');
    setStatusMsg('Restored default Six Seasons hexagon favicon.');
  };

  const [bulkFiles, setBulkFiles] = useState<File[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState('');

  const handleBulkGallery = async () => {
    if (bulkFiles.length === 0) return;
    setBulkBusy(true);
    try {
      let i = 0;
      for (const file of bulkFiles) {
        i += 1;
        setBulkProgress(`Uploading ${i} of ${bulkFiles.length}: ${file.name}…`);
        const fd = new FormData();
        fd.append('title', file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
        fd.append('category', gCat);
        fd.append('caption', '');
        fd.append('image', file);
        await api.adminCreateGalleryItem(password, fd);
      }
      setBulkFiles([]);
      setBulkProgress(`Uploaded ${bulkFiles.length} photos.`);
      await onReload();
    } catch (err) {
      setBulkProgress(err instanceof Error ? err.message : 'Bulk upload failed part-way.');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gFile) return;
    setBusyKey('new_gallery');
    try {
      const fd = new FormData();
      fd.append('title', gTitle || 'Six Seasons Photo');
      fd.append('category', gCat);
      fd.append('caption', gCaption);
      fd.append('image', gFile);
      await api.adminCreateGalleryItem(password, fd);
      setGTitle('');
      setGCaption('');
      setGFile(null);
      await onReload();
      setStatusMsg('New photo added to Gallery!');
    } finally {
      setBusyKey('');
    }
  };

  const slots = [
    { key: 'custom_logo_url', label: 'Brand Logo (PNG/SVG/JPG)', accept: 'image/*', isVideo: false },
    { key: 'favicon_url', label: 'Website Favicon (ICO/PNG/SVG)', accept: 'image/*,.ico', isVideo: false },
    { key: 'hero_bg_image', label: 'Hero Background Photo', accept: 'image/*', isVideo: false },
    { key: 'hero_card_img_1', label: 'Hero Flagship Preview Photo 1', accept: 'image/*', isVideo: false },
    { key: 'hero_card_img_2', label: 'Hero Flagship Preview Photo 2', accept: 'image/*', isVideo: false },
    { key: 'walkthrough_video_url', label: 'Venue Walkthrough Video (MP4/WEBM)', accept: 'video/*', isVideo: true },
    { key: 'card_front_url', label: 'VIP 3D Card Front', accept: 'image/*', isVideo: false },
    { key: 'card_back_url', label: 'VIP 3D Card Back', accept: 'image/*', isVideo: false },
    { key: 'about_team_url', label: 'About Team Photo', accept: 'image/*', isVideo: false },
  ];

  return (
    <div className="space-y-8">
      {statusMsg && (
        <div className="flex items-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-4 py-2.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Brand Logo, Hero Images & Video Slots */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
          <Video className="w-5 h-5 text-[#9A6B1F]" />
          <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
            Logos, Hero Images &amp; Walkthrough Video
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {slots.map((slot) => {
            const currentUrl = settingsForm[slot.key] || '';
            return (
              <div key={slot.key} className="glass-panel-light rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#9A6B1F]">{slot.label}</p>
                  <div className="h-32 rounded-xl bg-[#F7F0E3]/90 border border-[#E6C47B]/20 overflow-hidden flex items-center justify-center">
                    {!currentUrl ? (
                      <span className="text-[11px] text-[#2B050B]/50 px-3 text-center">
                        Default SVG Crest Active
                      </span>
                    ) : slot.isVideo ? (
                      <video src={currentUrl} controls className="w-full h-full object-cover" />
                    ) : (
                      <img src={currentUrl} alt={slot.label} className="w-full h-full object-cover" />
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block w-full text-center px-3 py-2 rounded-xl text-xs font-semibold gold-btn cursor-pointer">
                    <Upload className="w-3.5 h-3.5 inline mr-1" />
                    {busyKey === slot.key ? 'Uploading...' : 'Replace File'}
                    <input
                      type="file"
                      accept={slot.accept}
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSettingAsset(slot.key, e.target.files?.[0] || null, slot.label)
                      }
                    />
                  </label>
                  {slot.key === 'custom_logo_url' && currentUrl && (
                    <button
                      type="button"
                      onClick={async () => {
                        setBusyKey('custom_logo_url');
                        await api.adminSaveSettings(password, { custom_logo_url: '' });
                        setSettingsForm((s) => ({ ...s, custom_logo_url: '' }));
                        await onReload();
                        setBusyKey('');
                        setStatusMsg('Restored default hexagonal Six Seasons crest.');
                      }}
                      className="w-full py-1.5 rounded-xl text-[11px] liquid-glass-btn text-[#2B050B]/80"
                    >
                      Restore Default Crest
                    </button>
                  )}
                  {slot.key === 'favicon_url' && currentUrl && (
                    <button
                      type="button"
                      onClick={handleClearFavicon}
                      className="w-full py-1.5 rounded-xl text-[11px] liquid-glass-btn text-[#2B050B]/80"
                    >
                      Restore Default Favicon
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gallery Manager */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
          <ImageIcon className="w-5 h-5 text-[#9A6B1F]" />
          <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
            Gallery Photos ({galleryItems.length})
          </h2>
        </div>

        <form onSubmit={handleAddGallery} className="glass-panel-light rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <input
            type="text"
            required
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Photo title"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
          />
          <select
            value={gCat}
            onChange={(e) => setGCat(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
          >
            <option>Opening Day</option>
            <option>Interior</option>
            <option>Coffee &amp; Dessert</option>
            <option>Culinary &amp; Events</option>
            <option>Team &amp; Hospitality</option>
          </select>
          <input
            type="text"
            value={gCaption}
            onChange={(e) => setGCaption(e.target.value)}
            placeholder="Short caption..."
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
          />
          <input
            type="file"
            required
            accept="image/*"
            onChange={(e) => setGFile(e.target.files?.[0] || null)}
            className="text-xs text-[#2B050B]/80"
          />
          <button
            type="submit"
            disabled={busyKey === 'new_gallery'}
            className="py-2.5 px-4 rounded-xl text-xs font-semibold gold-btn"
          >
            {busyKey === 'new_gallery' ? 'Uploading...' : '+ Add Photo'}
          </button>
        </form>

        <div className="glass-panel-light rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#2B050B]">Bulk upload photos</p>
            <p className="text-[11px] text-[#2B050B]/60">
              Uploads sequentially into the “{gCat}” category above, titles taken from file names.
              {bulkProgress ? <span className="block text-[#9A6B1F] mt-1">{bulkProgress}</span> : null}
            </p>
          </div>
          <input
            type="file"
            multiple
            accept="image/*"
            aria-label="Select multiple gallery photos"
            onChange={(e) => setBulkFiles(Array.from(e.target.files || []))}
            className="text-xs text-[#2B050B]/80"
          />
          <button
            type="button"
            disabled={bulkBusy || bulkFiles.length === 0}
            onClick={() => void handleBulkGallery()}
            className="min-h-11 px-4 py-2.5 rounded-xl text-xs font-semibold gold-btn disabled:opacity-50 shrink-0"
          >
            {bulkBusy ? 'Uploading…' : `Upload ${bulkFiles.length || ''} photos`.trim()}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {galleryItems.map((g) => (
            <div key={g.id} className="glass-panel-light rounded-2xl p-2.5 space-y-2">
              <img src={g.image_url} alt={g.title} className="w-full h-28 object-cover rounded-xl" />
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#2B050B] truncate">{g.title}</p>
                  <p className="text-[10px] text-[#9A6B1F] truncate">{g.category}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminDeleteGalleryItem(password, g.id);
                    await onReload();
                  }}
                  className="text-red-300/70 hover:text-red-300 shrink-0"
                  aria-label={`Delete ${g.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminMenuEditorTab({
  password,
  menuItems,
  onReload,
}: {
  password: string;
  menuItems: MenuItem[];
  onReload: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Chinese Cuisine');
  const [pricePrimary, setPricePrimary] = useState(650);
  const [labelPrimary, setLabelPrimary] = useState('Full');
  const [priceSecondary, setPriceSecondary] = useState('');
  const [labelSecondary, setLabelSecondary] = useState('');
  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const [servingSize, setServingSize] = useState('1:3 (2–3 Persons)');
  const [isHalal, setIsHalal] = useState(true);
  const [description, setDescription] = useState('');
  const [newDishFile, setNewDishFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [uploadingId, setUploadingId] = useState<number | null>(null);

  const [editingDrafts, setEditingDrafts] = useState<
    Record<number, { price: string; spice: string; serving: string }>
  >({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menuItems.slice(0, 40);
    return menuItems
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          String(m.item_number).includes(q)
      )
      .slice(0, 40);
  }, [menuItems, search]);

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const created = await api.adminCreateMenuItem(password, {
      name,
      category,
      description,
      pricePrimary: Number(pricePrimary),
      labelPrimary,
      priceSecondary: priceSecondary ? Number(priceSecondary) : null,
      labelSecondary: labelSecondary || null,
      isHalal,
      spiceLevel,
      servingSize,
    });
    if (newDishFile && created.id) {
      const fd = new FormData();
      fd.append('image', newDishFile);
      await api.adminUploadMenuItemImage(password, created.id, fd);
    }
    setName('');
    setDescription('');
    setPriceSecondary('');
    setLabelSecondary('');
    setNewDishFile(null);
    setMsg('New dish added to live menu!');
    await onReload();
  };

  const handleUploadDishPhoto = async (itemId: number, file: File | null) => {
    if (!file) return;
    setUploadingId(itemId);
    try {
      const fd = new FormData();
      fd.append('image', file);
      await api.adminUploadMenuItemImage(password, itemId, fd);
      await onReload();
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAddDish} className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E6C47B]/20 pb-3">
          <UtensilsCrossed className="w-5 h-5 text-[#9A6B1F]" />
          <h2 className="font-serif text-2xl font-bold text-[#2B050B]">
            Add New Menu Dish (with Photo, Halal, Spice &amp; Serving)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dish name"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          >
            {MENU_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            required
            type="number"
            min={1}
            value={pricePrimary}
            onChange={(e) => setPricePrimary(Number(e.target.value))}
            placeholder="Primary Price (Tk.)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
          <input
            type="text"
            value={labelPrimary}
            onChange={(e) => setLabelPrimary(e.target.value)}
            placeholder="Portion label (e.g. Full)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={spiceLevel}
            onChange={(e) => setSpiceLevel(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          >
            <option>No Spice</option>
            <option>Mild</option>
            <option>Medium</option>
            <option>Spicy</option>
            <option>Extra Spicy</option>
          </select>
          <input
            type="text"
            value={servingSize}
            onChange={(e) => setServingSize(e.target.value)}
            placeholder="Serving size (e.g. 1:1 or 1:3)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
          <input
            type="number"
            value={priceSecondary}
            onChange={(e) => setPriceSecondary(e.target.value)}
            placeholder="2nd Price (optional)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
          <input
            type="text"
            value={labelSecondary}
            onChange={(e) => setLabelSecondary(e.target.value)}
            placeholder="2nd Label (e.g. Half)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs sm:text-sm text-[#2B050B]"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setNewDishFile(e.target.files?.[0] || null)}
            className="text-xs text-[#2B050B]/80"
          />
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-emerald-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isHalal}
              onChange={(e) => setIsHalal(e.target.checked)}
              className="accent-emerald-400 w-4 h-4"
            />
            <span>100% Halal Certified Badge</span>
          </label>
        </div>

        {msg && <p className="text-xs text-emerald-300">{msg}</p>}

        <button type="submit" className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold gold-btn inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Add Dish to Menu
        </button>
      </form>

      {/* Edit Existing Dishes */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-serif text-2xl font-bold text-[#2B050B]">
            Edit Dishes, Photos, Halal, Spice &amp; Serving ({menuItems.length})
          </h3>
          <div className="relative sm:w-80">
            <Search className="w-4 h-4 text-[#9A6B1F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish name or #..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#F7F0E3]/80 border border-[#E6C47B]/25 text-xs text-[#2B050B]"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((item) => {
            const draft = editingDrafts[item.id] ?? {
              price: String(item.price_primary),
              spice: item.spice_level || 'Mild',
              serving: item.serving_size || '1:2 (2 Persons)',
            };
            return (
              <div
                key={item.id}
                className="glass-panel-light rounded-2xl p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-16 h-14 rounded-xl bg-[#F7F0E3]/90 border border-[#E6C47B]/25 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] text-[#9A6B1F]/65 text-center px-1">
                        Blank Slot
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#9A6B1F]">
                      #{String(item.item_number).padStart(2, '0')} · {item.category}
                    </p>
                    <p className="text-sm font-semibold text-[#2B050B] truncate">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <label className="text-[11px] px-2 py-0.5 rounded-lg gold-btn font-semibold cursor-pointer">
                        {uploadingId === item.id
                          ? 'Uploading...'
                          : item.image_url
                            ? 'Change Photo'
                            : '+ Add Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadDishPhoto(item.id, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                      {item.image_url && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminUpdateMenuItem(password, item.id, { imageUrl: '' });
                            await onReload();
                          }}
                          className="text-[11px] text-red-300/80 hover:underline"
                        >
                          Clear Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-[#2B050B]/65">Tk.</span>
                    <input
                      type="number"
                      value={draft.price}
                      onChange={(e) =>
                        setEditingDrafts((p) => ({
                          ...p,
                          [item.id]: { ...draft, price: e.target.value },
                        }))
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-[#F7F0E3] border border-[#E6C47B]/30 text-xs text-[#9A6B1F]"
                    />
                  </div>

                  <select
                    value={draft.spice}
                    onChange={(e) =>
                      setEditingDrafts((p) => ({
                        ...p,
                        [item.id]: { ...draft, spice: e.target.value },
                      }))
                    }
                    className="px-2 py-1 rounded-lg bg-[#F7F0E3] border border-[#E6C47B]/30 text-[11px] text-[#2B050B]"
                  >
                    <option>No Spice</option>
                    <option>Mild</option>
                    <option>Medium</option>
                    <option>Spicy</option>
                    <option>Extra Spicy</option>
                  </select>

                  <input
                    type="text"
                    value={draft.serving}
                    onChange={(e) =>
                      setEditingDrafts((p) => ({
                        ...p,
                        [item.id]: { ...draft, serving: e.target.value },
                      }))
                    }
                    placeholder="Serving (1:2)"
                    className="w-28 px-2 py-1 rounded-lg bg-[#F7F0E3] border border-[#E6C47B]/30 text-[11px] text-[#2B050B]"
                  />

                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminUpdateMenuItem(password, item.id, {
                        pricePrimary: Number(draft.price),
                        spiceLevel: draft.spice,
                        servingSize: draft.serving,
                      });
                      await onReload();
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold gold-btn"
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminUpdateMenuItem(password, item.id, {
                        isHalal: item.is_halal !== 1,
                      });
                      await onReload();
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] border ${
                      item.is_halal === 1
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'liquid-glass-btn text-[#2B050B]/55'
                    }`}
                  >
                    Halal
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminUpdateMenuItem(password, item.id, {
                        isFeatured: item.is_featured !== 1,
                      });
                      await onReload();
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border ${
                      item.is_featured === 1
                        ? 'bg-[#E6C47B]/20 border-[#E6C47B] text-[#9A6B1F]'
                        : 'liquid-glass-btn text-[#2B050B]/65'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminUpdateMenuItem(password, item.id, {
                        isAvailable: item.is_available !== 1,
                      });
                      await onReload();
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] border ${
                      item.is_available === 1
                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                        : 'bg-red-500/15 border-red-400/30 text-red-200'
                    }`}
                  >
                    {item.is_available === 1 ? 'Active' : 'Hidden'}
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteMenuItem(password, item.id);
                      await onReload();
                    }}
                    className="p-1.5 rounded-lg text-red-300/70 hover:text-red-300"
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
