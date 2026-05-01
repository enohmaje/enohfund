import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  FileText, Edit3, Save, X, Loader2, ArrowRight,
  Send, Plus, Trash2, ChevronDown, ChevronUp, Camera, Pencil,
  History, Image as ImageIcon,
} from 'lucide-react';
import { format } from 'date-fns';

const SECTOR_OPTIONS = [
  { value: 'Fintech', label: 'Fintech' },
  { value: 'Healthtech', label: 'Healthtech' },
  { value: 'Edtech', label: 'Edtech' },
  { value: 'Agritech', label: 'Agritech' },
  { value: 'E-commerce', label: 'E-commerce' },
  { value: 'Logistics', label: 'Logistics' },
  { value: 'Clean Energy', label: 'Clean Energy' },
  { value: 'Creative Economy', label: 'Creative Economy' },
  { value: 'SaaS', label: 'SaaS' },
  { value: 'Other', label: 'Other' },
];

const FUNDING_PATH_OPTIONS = [
  { value: 'fund_and_grow', label: 'Path A — Fund & Grow' },
  { value: 'income_share', label: 'Path B — Income Share' },
  { value: 'first_refusal', label: 'Path C — First Refusal' },
];

interface Application {
  id: string;
  name: string;
  email: string;
  country: string;
  what_building: string;
  what_would_build: string;
  why_funding: string;
  linkedin_twitter: string | null;
  sector: string | null;
  funding_path: string | null;
  proof_of_work: string | null;
  monthly_income: string | null;
  avatar_url: string | null;
  status: string;
  created_at: string;
}

interface BuilderUpdate {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

interface UpdateRevision {
  id: string;
  update_id: string;
  title: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

export default function BuilderApplicationManager() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState<Partial<Application>>({});
  const [expanded, setExpanded] = useState(false);

  // Updates state
  const [updates, setUpdates] = useState<BuilderUpdate[]>([]);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateContent, setUpdateContent] = useState('');
  const [updateImageUrl, setUpdateImageUrl] = useState<string | null>(null);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [posting, setPosting] = useState(false);

  // Edit-update state
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [editUpdateTitle, setEditUpdateTitle] = useState('');
  const [editUpdateContent, setEditUpdateContent] = useState('');
  const [editUpdateImageUrl, setEditUpdateImageUrl] = useState<string | null>(null);
  const [originalEditSnapshot, setOriginalEditSnapshot] = useState<{ title: string; content: string; image_url: string | null } | null>(null);
  const [uploadingEdit, setUploadingEdit] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);

  // History
  const [historyOpenFor, setHistoryOpenFor] = useState<string | null>(null);
  const [revisionsByUpdate, setRevisionsByUpdate] = useState<Record<string, UpdateRevision[]>>({});
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Avatar upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const newImageInputRef = useRef<HTMLInputElement>(null);
  const editImageInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user?.email) { setLoading(false); return; }
    loadApplication();
  }, [user]);

  const loadApplication = async () => {
    if (!user?.email) return;
    const { data } = await supabase
      .from('builder_applications')
      .select('*')
      .eq('email', user.email)
      .limit(1)
      .maybeSingle();

    setApplication(data);
    if (data) loadUpdates(data.id);
    setLoading(false);
  };

  const loadUpdates = async (appId: string) => {
    const { data } = await supabase
      .from('builder_updates')
      .select('id, title, content, image_url, created_at')
      .eq('builder_application_id', appId)
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });
    setUpdates((data as BuilderUpdate[]) || []);
  };

  const startEdit = () => {
    if (!application) return;
    setEditData({
      what_building: application.what_building,
      what_would_build: application.what_would_build,
      why_funding: application.why_funding,
      linkedin_twitter: application.linkedin_twitter,
      country: application.country,
      sector: application.sector,
      proof_of_work: application.proof_of_work,
      monthly_income: application.monthly_income,
      funding_path: application.funding_path,
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!application) return;
    setSaving(true);
    const { error } = await supabase
      .from('builder_applications')
      .update({
        what_building: editData.what_building,
        what_would_build: editData.what_would_build,
        why_funding: editData.why_funding,
        linkedin_twitter: editData.linkedin_twitter || null,
        country: editData.country,
        sector: editData.sector || null,
        proof_of_work: editData.proof_of_work || null,
        monthly_income: editData.monthly_income || null,
        funding_path: editData.funding_path || null,
      })
      .eq('id', application.id);
    setSaving(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Application updated!' });
      setEditing(false);
      loadApplication();
    }
  };

  const uploadUpdateImage = async (file: File): Promise<string | null> => {
    if (!user) return null;
    const ext = file.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('update-images').upload(filePath, file, { upsert: true });
    if (upErr) {
      toast({ title: 'Image upload failed', description: upErr.message, variant: 'destructive' });
      return null;
    }
    const { data: urlData } = supabase.storage.from('update-images').getPublicUrl(filePath);
    return urlData.publicUrl;
  };

  const handleNewUpdateImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingNew(true);
    const url = await uploadUpdateImage(file);
    setUploadingNew(false);
    if (url) setUpdateImageUrl(url);
    e.target.value = '';
  };

  const handleEditUpdateImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingEdit(true);
    const url = await uploadUpdateImage(file);
    setUploadingEdit(false);
    if (url) setEditUpdateImageUrl(url);
    e.target.value = '';
  };

  const postUpdate = async () => {
    if (!updateTitle.trim() || !updateContent.trim() || !application || !user) return;
    setPosting(true);
    const { error } = await supabase.from('builder_updates').insert({
      builder_application_id: application.id,
      user_id: user.id,
      title: updateTitle.trim(),
      content: updateContent.trim(),
      image_url: updateImageUrl,
    } as any);
    setPosting(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Update posted!' });
      setUpdateTitle('');
      setUpdateContent('');
      setUpdateImageUrl(null);
      setShowUpdateForm(false);
      loadUpdates(application.id);
    }
  };

  const deleteUpdate = async (id: string) => {
    setUpdates(prev => prev.filter(u => u.id !== id));
    const { error } = await supabase.from('builder_updates').delete().eq('id', id);
    if (error) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
      if (application) loadUpdates(application.id);
    }
  };

  const startEditUpdate = (u: BuilderUpdate) => {
    setEditingUpdateId(u.id);
    setEditUpdateTitle(u.title);
    setEditUpdateContent(u.content);
    setEditUpdateImageUrl(u.image_url);
    setOriginalEditSnapshot({ title: u.title, content: u.content, image_url: u.image_url });
  };

  const cancelEditUpdate = () => {
    // Restore originals — no DB writes have happened, so simply discarding state is enough
    setEditingUpdateId(null);
    setEditUpdateTitle('');
    setEditUpdateContent('');
    setEditUpdateImageUrl(null);
    setOriginalEditSnapshot(null);
  };

  const saveEditUpdate = async () => {
    if (!editingUpdateId || !editUpdateTitle.trim() || !editUpdateContent.trim() || !originalEditSnapshot) return;

    const id = editingUpdateId;
    const newTitle = editUpdateTitle.trim();
    const newContent = editUpdateContent.trim();
    const newImage = editUpdateImageUrl;
    const snapshot = originalEditSnapshot;

    // Optimistic UI: apply changes locally and close the editor immediately
    setUpdates(prev => prev.map(u =>
      u.id === id ? { ...u, title: newTitle, content: newContent, image_url: newImage } : u
    ));
    setSavingUpdate(true);
    setEditingUpdateId(null);

    const { error } = await supabase
      .from('builder_updates')
      .update({ title: newTitle, content: newContent, image_url: newImage } as any)
      .eq('id', id);

    setSavingUpdate(false);

    if (error) {
      // Rollback
      setUpdates(prev => prev.map(u =>
        u.id === id ? { ...u, title: snapshot.title, content: snapshot.content, image_url: snapshot.image_url } : u
      ));
      toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Update edited!' });
      // Refresh history if open for this update
      if (historyOpenFor === id) loadRevisions(id);
    }

    setEditUpdateTitle('');
    setEditUpdateContent('');
    setEditUpdateImageUrl(null);
    setOriginalEditSnapshot(null);
  };

  const loadRevisions = async (updateId: string) => {
    setLoadingHistory(true);
    const { data } = await supabase
      .from('builder_update_revisions')
      .select('id, update_id, title, content, image_url, created_at')
      .eq('update_id', updateId)
      .order('created_at', { ascending: false });
    setRevisionsByUpdate(prev => ({ ...prev, [updateId]: (data as UpdateRevision[]) || [] }));
    setLoadingHistory(false);
  };

  const toggleHistory = async (updateId: string) => {
    if (historyOpenFor === updateId) {
      setHistoryOpenFor(null);
      return;
    }
    setHistoryOpenFor(updateId);
    if (!revisionsByUpdate[updateId]) await loadRevisions(updateId);
  };


  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !application || !user) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
    if (uploadErr) {
      toast({ title: 'Upload failed', description: uploadErr.message, variant: 'destructive' });
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
    const { error: updateErr } = await supabase
      .from('builder_applications')
      .update({ avatar_url: urlData.publicUrl } as any)
      .eq('id', application.id);
    setUploading(false);
    if (updateErr) {
      toast({ title: 'Error', description: updateErr.message, variant: 'destructive' });
    } else {
      toast({ title: 'Photo updated! 📸' });
      loadApplication();
    }
  };

  if (loading) {
    return <div className="h-24 rounded-2xl bg-muted animate-pulse" />;
  }

  // No application yet — show CTA
  if (!application) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h2 className="font-semibold text-foreground text-sm">Builder Application</h2>
        </div>
        <p className="text-sm text-muted-foreground">You haven't submitted an application yet.</p>
        <Link
          to="/m/apply"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary press"
        >
          Apply now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const statusColor = application.status === 'approved'
    ? 'bg-primary/10 text-primary'
    : application.status === 'pending'
    ? 'bg-accent text-accent-foreground'
    : 'bg-destructive/10 text-destructive';

  return (
    <div className="space-y-3">
      {/* Application card */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-foreground text-sm">Your Application</h2>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${statusColor}`}>
            {application.status}
          </span>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-3">
          <div className="relative">
            {application.avatar_url ? (
              <img src={application.avatar_url} alt={application.name} className="h-14 w-14 rounded-full object-cover border-2 border-primary/20" />
            ) : (
              <div className="h-14 w-14 rounded-full gradient-primary flex items-center justify-center shadow-glow">
                <span className="text-lg font-bold text-primary-foreground">{application.name.charAt(0)}</span>
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary flex items-center justify-center shadow-md press"
            >
              {uploading ? <Loader2 className="h-3 w-3 text-primary-foreground animate-spin" /> : <Camera className="h-3 w-3 text-primary-foreground" />}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>
          <div>
            <p className="font-semibold text-foreground">{application.name}</p>
            <p className="text-xs text-muted-foreground">{application.email}</p>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            <Field label="Country" value={editData.country || ''} onChange={(v) => setEditData({ ...editData, country: v })} />
            <Field label="LinkedIn / Twitter" value={editData.linkedin_twitter || ''} onChange={(v) => setEditData({ ...editData, linkedin_twitter: v })} />
            <FieldArea label="What are you building?" value={editData.what_building || ''} onChange={(v) => setEditData({ ...editData, what_building: v })} />
            <FieldArea label="What would you build with funding?" value={editData.what_would_build || ''} onChange={(v) => setEditData({ ...editData, what_would_build: v })} />
            <FieldArea label="Why do you need funding?" value={editData.why_funding || ''} onChange={(v) => setEditData({ ...editData, why_funding: v })} />
            <SelectField label="Sector" value={editData.sector || ''} onChange={(v) => setEditData({ ...editData, sector: v })} options={SECTOR_OPTIONS} placeholder="Select a sector" />
            <FieldArea label="Proof of Work" value={editData.proof_of_work || ''} onChange={(v) => setEditData({ ...editData, proof_of_work: v })} />
            <Field label="Monthly Income" value={editData.monthly_income || ''} onChange={(v) => setEditData({ ...editData, monthly_income: v })} />
            <SelectField label="Funding Path" value={editData.funding_path || ''} onChange={(v) => setEditData({ ...editData, funding_path: v })} options={FUNDING_PATH_OPTIONS} placeholder="Select a path" />
            <div className="flex gap-2">
              <Button onClick={saveEdit} disabled={saving} className="flex-1 h-10 rounded-xl gradient-primary shadow-glow press text-sm font-semibold">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                Save
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} className="h-10 rounded-xl press">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <>
            <button onClick={() => setExpanded(!expanded)} className="w-full text-left">
              <p className="text-sm text-muted-foreground line-clamp-2">{application.what_building}</p>
              <span className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-1">
                {expanded ? 'Less' : 'More'} {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </span>
            </button>

            {expanded && (
              <div className="space-y-2 text-sm animate-fade-in">
                <Detail label="Country" value={application.country} />
                <Detail label="What you'd build" value={application.what_would_build} />
                <Detail label="Why funding" value={application.why_funding} />
                {application.linkedin_twitter && <Detail label="Profile" value={application.linkedin_twitter} />}
                {application.sector && <Detail label="Sector" value={application.sector} />}
                {application.proof_of_work && <Detail label="Proof of Work" value={application.proof_of_work} />}
                {application.monthly_income && <Detail label="Monthly Income" value={application.monthly_income} />}
                {application.funding_path && <Detail label="Funding Path" value={application.funding_path} />}
                <p className="text-[10px] text-muted-foreground">
                  Applied {format(new Date(application.created_at), 'MMM d, yyyy')}
                </p>
              </div>
            )}

            <button onClick={startEdit} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary press">
              <Edit3 className="h-3.5 w-3.5" /> Edit application
            </button>
          </>
        )}
      </div>

      {/* Updates section */}
      {application && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground text-sm">Your Updates</h3>
            <button
              onClick={() => setShowUpdateForm(!showUpdateForm)}
              className="h-7 w-7 rounded-full gradient-primary flex items-center justify-center shadow-glow press"
            >
              {showUpdateForm ? <X className="h-3.5 w-3.5 text-primary-foreground" /> : <Plus className="h-3.5 w-3.5 text-primary-foreground" />}
            </button>
          </div>

          {showUpdateForm && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3 animate-fade-in">
              <Input
                placeholder="Update title"
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                className="rounded-xl h-10 bg-card border-border/60"
              />
              <Textarea
                placeholder="Share your progress, milestones, learnings..."
                value={updateContent}
                onChange={(e) => setUpdateContent(e.target.value)}
                className="rounded-xl bg-card border-border/60 min-h-[100px]"
              />

              {updateImageUrl && (
                <div className="relative rounded-xl overflow-hidden border border-border">
                  <img src={updateImageUrl} alt="Update attachment preview" className="w-full max-h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => setUpdateImageUrl(null)}
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-background/90 backdrop-blur flex items-center justify-center press shadow-md"
                    aria-label="Remove image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => newImageInputRef.current?.click()}
                  disabled={uploadingNew}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary press disabled:opacity-50"
                >
                  {uploadingNew ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImageIcon className="h-3.5 w-3.5" />}
                  {uploadingNew ? 'Uploading…' : updateImageUrl ? 'Replace image' : 'Attach image'}
                </button>
                <input
                  ref={newImageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleNewUpdateImage}
                />
              </div>

              <Button
                onClick={postUpdate}
                disabled={posting || uploadingNew || !updateTitle.trim() || !updateContent.trim()}
                className="w-full h-10 rounded-xl font-semibold text-sm gradient-primary shadow-glow press"
              >
                {posting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                {posting ? 'Posting...' : 'Post Update'}
              </Button>
            </div>
          )}

          {updates.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              No updates yet — share your progress with funders!
            </p>
          ) : (
            <div className="space-y-2">
              {updates.map((u) => {
                const isEditing = editingUpdateId === u.id;
                const historyOpen = historyOpenFor === u.id;
                const revisions = revisionsByUpdate[u.id] || [];
                return (
                  <div key={u.id} className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
                    {isEditing ? (
                      <div className="space-y-2 animate-fade-in">
                        <Input
                          value={editUpdateTitle}
                          onChange={(e) => setEditUpdateTitle(e.target.value)}
                          placeholder="Update title"
                          className="rounded-xl h-9 bg-card border-border/60 text-sm"
                          disabled={savingUpdate}
                        />
                        <Textarea
                          value={editUpdateContent}
                          onChange={(e) => setEditUpdateContent(e.target.value)}
                          placeholder="Update content"
                          className="rounded-xl bg-card border-border/60 min-h-[80px] text-sm"
                          disabled={savingUpdate}
                        />

                        {editUpdateImageUrl && (
                          <div className="relative rounded-xl overflow-hidden border border-border">
                            <img src={editUpdateImageUrl} alt="Update attachment preview" className="w-full max-h-40 object-cover" />
                            <button
                              type="button"
                              onClick={() => setEditUpdateImageUrl(null)}
                              disabled={savingUpdate}
                              className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-background/90 backdrop-blur flex items-center justify-center press shadow-md disabled:opacity-50"
                              aria-label="Remove image"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => editImageInputRef.current?.click()}
                            disabled={uploadingEdit || savingUpdate}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary press disabled:opacity-50"
                          >
                            {uploadingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImageIcon className="h-3.5 w-3.5" />}
                            {uploadingEdit ? 'Uploading…' : editUpdateImageUrl ? 'Replace' : 'Attach image'}
                          </button>
                          <input
                            ref={editImageInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleEditUpdateImage}
                          />
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={saveEditUpdate}
                            disabled={savingUpdate || uploadingEdit || !editUpdateTitle.trim() || !editUpdateContent.trim()}
                            className="flex-1 h-9 rounded-xl gradient-primary shadow-glow press text-xs font-semibold"
                          >
                            {savingUpdate ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Save className="h-3.5 w-3.5 mr-1" />}
                            {savingUpdate ? 'Saving…' : 'Save'}
                          </Button>
                          <Button variant="outline" onClick={cancelEditUpdate} disabled={savingUpdate} className="h-9 rounded-xl press">
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-foreground truncate flex items-center gap-1.5">
                              {u.title}
                              {savingUpdate && (
                                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                              )}
                            </h4>
                            <p className="text-[10px] text-muted-foreground">{format(new Date(u.created_at), 'MMM d, yyyy')}</p>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button onClick={() => toggleHistory(u.id)} className={`p-1 rounded-lg transition-colors press ${historyOpen ? 'bg-primary/10' : 'hover:bg-primary/10'}`} aria-label="Version history">
                              <History className={`h-3.5 w-3.5 ${historyOpen ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`} />
                            </button>
                            <button onClick={() => startEditUpdate(u)} className="p-1 rounded-lg hover:bg-primary/10 transition-colors press" aria-label="Edit update">
                              <Pencil className="h-3.5 w-3.5 text-muted-foreground hover:text-primary" />
                            </button>
                            <button onClick={() => deleteUpdate(u.id)} className="p-1 rounded-lg hover:bg-destructive/10 transition-colors press" aria-label="Delete update">
                              <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                            </button>
                          </div>
                        </div>
                        {u.image_url && (
                          <img src={u.image_url} alt={u.title} className="w-full max-h-40 object-cover rounded-xl border border-border" />
                        )}
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{u.content}</p>

                        {historyOpen && (
                          <div className="mt-2 pt-2 border-t border-border space-y-2 animate-fade-in">
                            <div className="flex items-center gap-1.5">
                              <History className="h-3 w-3 text-primary" />
                              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                Version History
                              </p>
                            </div>
                            {loadingHistory && !revisions.length ? (
                              <div className="flex items-center gap-2 py-2">
                                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                                <span className="text-[11px] text-muted-foreground">Loading…</span>
                              </div>
                            ) : revisions.length === 0 ? (
                              <p className="text-[11px] text-muted-foreground py-1">No edits yet — this is the original version.</p>
                            ) : (
                              <ol className="space-y-2">
                                {revisions.map((r, idx) => (
                                  <li key={r.id} className="rounded-xl bg-muted/40 border border-border/60 p-2.5 space-y-1">
                                    <span className="text-[10px] font-semibold text-muted-foreground">
                                      v{revisions.length - idx} · {format(new Date(r.created_at), 'MMM d, yyyy h:mm a')}
                                    </span>
                                    <p className="text-xs font-semibold text-foreground">{r.title}</p>
                                    <p className="text-[11px] text-muted-foreground line-clamp-3 leading-relaxed">{r.content}</p>
                                    {r.image_url && (
                                      <img src={r.image_url} alt="Previous version" className="w-full max-h-24 object-cover rounded-lg border border-border/60" />
                                    )}
                                  </li>
                                ))}
                              </ol>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="rounded-xl h-10 bg-card border-border/60" />
    </div>
  );
}

function FieldArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} className="rounded-xl bg-card border-border/60 min-h-[80px]" />
    </div>
  );
}

function SelectField({ label, value, onChange, options, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder: string;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-10 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{label}</p>
      <p className="text-muted-foreground leading-relaxed">{value}</p>
    </div>
  );
}
