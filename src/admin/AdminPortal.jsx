import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Inbox,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import {
  createAdminProject,
  deleteAdminMessage,
  deleteAdminProject,
  fetchAdminMessages,
  fetchAdminPortfolio,
  saveAdminSiteContent,
  updateAdminProject,
  uploadAdminMedia,
} from '../services/portfolioApi';
import { handleResumeDownload, normalizePdfFileName } from '../utils/resumeDownload';
import './admin.css';

const TABS = [
  { id: 'profile', label: 'Hero & Profile', icon: UserRound },
  { id: 'about', label: 'About Me', icon: UserRound },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'contact', label: 'Contact & Inbox', icon: Inbox },
];

const EMPTY_PROJECT_FORM = {
  id: null,
  title: '',
  category: 'Full-Stack Application',
  description: '',
  technologiesText: '',
  githubUrl: '',
  liveDemoUrl: '',
  image: '/images/project-interview.svg',
  isPublished: true,
  displayOrder: 0,
};

export default function AdminPortal({ token, admin, onLogout, onBackToSite, onContentUpdated }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [siteContent, setSiteContent] = useState(null);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);

  const showNotice = (type, message) => {
    setFeedback({ type, message });
  };

  const applyPortfolioPayload = useCallback((portfolioPayload, inboxMessages) => {
    setMigrationRequired(Boolean(portfolioPayload.migrationRequired));
    setSiteContent({
      personalInfo: portfolioPayload.personalInfo,
      about: portfolioPayload.about,
      skills: portfolioPayload.skills || [],
      education: portfolioPayload.education || [],
      achievements: portfolioPayload.achievements || [],
      contact: portfolioPayload.contact,
    });
    setProjects(portfolioPayload.projects || []);
    setMessages(inboxMessages || []);
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setFeedback({ type: '', message: '' });
    try {
      const [portfolioPayload, inboxMessages] = await Promise.all([
        fetchAdminPortfolio(token),
        fetchAdminMessages(token, 100),
      ]);
      applyPortfolioPayload(portfolioPayload, inboxMessages);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        onLogout();
        return;
      }
      showNotice('error', err?.message || 'Failed to load admin workspace.');
    } finally {
      setLoading(false);
    }
  }, [token, onLogout, applyPortfolioPayload]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAdminPortfolio(token), fetchAdminMessages(token, 100)])
      .then(([portfolioPayload, inboxMessages]) => {
        if (!cancelled) {
          applyPortfolioPayload(portfolioPayload, inboxMessages);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401 || err?.status === 403) {
          onLogout();
          return;
        }
        showNotice('error', err?.message || 'Failed to load admin workspace.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, onLogout, applyPortfolioPayload]);

  const handleSaveSiteContent = async (event) => {
    if (event) event.preventDefault();
    if (!siteContent) return;

    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const updated = await saveAdminSiteContent(token, siteContent);
      setSiteContent({
        personalInfo: updated.personalInfo,
        about: updated.about,
        skills: updated.skills || [],
        education: updated.education || [],
        achievements: updated.achievements || [],
        contact: updated.contact,
      });
      showNotice('success', 'All portfolio changes have been saved to Supabase.');
      onContentUpdated?.();
    } catch (err) {
      showNotice('error', err?.message || 'Could not save portfolio settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file, kind, buildUpdatedSiteContent) => {
    if (!file) return;
    setUploadingField(kind);
    setFeedback({ type: '', message: '' });
    try {
      const uploaded = await uploadAdminMedia(token, file, kind);
      const nextSiteContent = buildUpdatedSiteContent(uploaded.url, uploaded.originalName);

      if (nextSiteContent) {
        const updated = await saveAdminSiteContent(token, nextSiteContent);
        setSiteContent({
          personalInfo: updated.personalInfo,
          about: updated.about,
          skills: updated.skills || [],
          education: updated.education || [],
          achievements: updated.achievements || [],
          contact: updated.contact,
        });
        onContentUpdated?.();
        showNotice(
          'success',
          `Uploaded "${uploaded.originalName}" to Cloudinary and saved to your live portfolio.`
        );
      } else {
        showNotice('success', `Uploaded "${uploaded.originalName}" to Cloudinary.`);
      }
    } catch (err) {
      showNotice('error', err?.message || 'File upload failed.');
    } finally {
      setUploadingField('');
    }
  };

  const updatePersonalField = (field, value) => {
    setSiteContent((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  const updateSocialField = (field, value) => {
    setSiteContent((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        socials: {
          ...prev.personalInfo.socials,
          [field]: value,
        },
      },
    }));
  };

  const handleSubmitProject = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });

    const payload = {
      title: projectForm.title,
      category: projectForm.category,
      description: projectForm.description,
      technologies: projectForm.technologiesText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      githubUrl: projectForm.githubUrl,
      liveDemoUrl: projectForm.liveDemoUrl,
      image: projectForm.image,
      isPublished: projectForm.isPublished,
      displayOrder: Number(projectForm.displayOrder) || 0,
    };

    try {
      if (projectForm.id) {
        const updated = await updateAdminProject(token, projectForm.id, payload);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showNotice('success', `Updated project "${updated.title}".`);
      } else {
        const created = await createAdminProject(token, payload);
        setProjects((prev) => [...prev, created]);
        showNotice('success', `Created project "${created.title}".`);
      }
      setProjectForm({
        ...EMPTY_PROJECT_FORM,
        displayOrder: projects.length + 1,
      });
      onContentUpdated?.();
    } catch (err) {
      showNotice('error', err?.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const startEditingProject = (project) => {
    setProjectForm({
      id: project.id,
      title: project.title || '',
      category: project.category || 'Full-Stack Application',
      description: project.description || '',
      technologiesText: (project.technologies || []).join(', '),
      githubUrl: project.githubUrl || '',
      liveDemoUrl: project.liveDemoUrl || '',
      image: project.image || '',
      isPublished: project.isPublished !== false,
      displayOrder: project.displayOrder ?? 0,
    });
  };

  const handleToggleProjectPublish = async (project) => {
    try {
      const updated = await updateAdminProject(token, project.id, {
        isPublished: !project.isPublished,
      });
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      onContentUpdated?.();
    } catch (err) {
      showNotice('error', err?.message || 'Failed to update publish status.');
    }
  };

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    try {
      await deleteAdminProject(token, project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      if (projectForm.id === project.id) {
        setProjectForm(EMPTY_PROJECT_FORM);
      }
      showNotice('success', `Deleted "${project.title}".`);
      onContentUpdated?.();
    } catch (err) {
      showNotice('error', err?.message || 'Failed to delete project.');
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm('Delete this contact message permanently?')) return;
    try {
      await deleteAdminMessage(token, msgId);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      showNotice('success', 'Message removed from inbox.');
    } catch (err) {
      showNotice('error', err?.message || 'Failed to delete message.');
    }
  };

  return (
    <section className="admin-shell" aria-label="Portfolio Admin Studio">
      <div className="container">
        <header className="admin-header">
          <div className="admin-header__inner">
            <div className="admin-header__brand">
              <span className="admin-header__mark">PY</span>
              <div>
                <h1 className="admin-header__title">Portfolio Admin Studio</h1>
                <p className="admin-header__sub">
                  Verified session: {admin?.email || 'Administrator'}
                </p>
              </div>
            </div>

            <div className="admin-header__actions">
              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={loadWorkspace}
                disabled={loading}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>

              <a
                href="/"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={(event) => {
                  if (onBackToSite) {
                    event.preventDefault();
                    onBackToSite();
                  }
                }}
              >
                <ExternalLink size={14} />
                <span>Preview Portfolio</span>
              </a>

              <button
                type="button"
                className="admin-btn admin-btn--danger admin-btn--sm"
                onClick={onLogout}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>
      </div>

      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count =
              tab.id === 'projects'
                ? projects.length
                : tab.id === 'contact'
                  ? messages.length
                  : null;

            return (
              <button
                key={tab.id}
                type="button"
                className={`admin-tab ${activeTab === tab.id ? 'admin-tab--active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="admin-tab__left">
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </span>
                {count !== null && <span className="admin-tab__count">{count}</span>}
              </button>
            );
          })}
        </aside>

        <main className="admin-panel">
          {migrationRequired && (
            <div className="admin-alert admin-alert--warning" role="status">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Database migration required:</strong> Run{' '}
                <code>backend/database/migrations/002_portfolio_content_and_seed.sql</code> inside
                your Supabase SQL Editor before saving edits so the <code>portfolio_settings</code>{' '}
                table and seeded projects are ready.
              </div>
            </div>
          )}

          {feedback.message && (
            <div
              className={`admin-alert ${
                feedback.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
              }`}
              role="status"
            >
              {feedback.type === 'error' ? (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {loading || !siteContent ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '2rem 0' }}>
              <Loader2 size={20} className="animate-spin" />
              <span>Loading portfolio data...</span>
            </div>
          ) : (
            <>
              {activeTab === 'profile' && (
                <form onSubmit={handleSaveSiteContent}>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">Hero, Profile & Footer</h2>
                      <p className="admin-panel__desc">
                        Edit your personal brand, hero summary, resume PDF, and profile photo.
                      </p>
                    </div>
                    <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                      <Save size={15} />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>

                  <div className="admin-grid-2">
                    <div className="admin-form-group">
                      <label className="admin-label">Full Name</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.name}
                        onChange={(e) => updatePersonalField('name', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Monogram Initials</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.initials}
                        onChange={(e) => updatePersonalField('initials', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Role Title Pill</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.roleTitle}
                        onChange={(e) => updatePersonalField('roleTitle', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Location</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.location}
                        onChange={(e) => updatePersonalField('location', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Role Subtitle</label>
                    <input
                      className="admin-input"
                      value={siteContent.personalInfo.roleSubtitle}
                      onChange={(e) => updatePersonalField('roleSubtitle', e.target.value)}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Hero Introduction</label>
                    <textarea
                      className="admin-textarea"
                      value={siteContent.personalInfo.heroIntroduction}
                      onChange={(e) => updatePersonalField('heroIntroduction', e.target.value)}
                    />
                  </div>

                  <div className="admin-grid-2">
                    <div className="admin-form-group">
                      <label className="admin-label">Public Email</label>
                      <input
                        type="email"
                        className="admin-input"
                        value={siteContent.personalInfo.emailPlaceholder}
                        onChange={(e) => updatePersonalField('emailPlaceholder', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Footer Tagline</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.footerTagline}
                        onChange={(e) => updatePersonalField('footerTagline', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">GitHub URL</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.socials?.github || ''}
                        onChange={(e) => updateSocialField('github', e.target.value)}
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">LinkedIn URL</label>
                      <input
                        className="admin-input"
                        value={siteContent.personalInfo.socials?.linkedin || ''}
                        onChange={(e) => updateSocialField('linkedin', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Footer Description</label>
                    <input
                      className="admin-input"
                      value={siteContent.personalInfo.footerDescription}
                      onChange={(e) => updatePersonalField('footerDescription', e.target.value)}
                    />
                  </div>

                  <div className="admin-grid-2">
                    <div className="admin-subcard">
                      <div className="admin-subcard__head">
                        <h3 className="admin-subcard__title">Profile Photo (Cloudinary)</h3>
                      </div>
                      <div className="admin-upload-box">
                        {siteContent.personalInfo.profileImage && (
                          <img
                            src={siteContent.personalInfo.profileImage}
                            alt="Profile preview"
                            className="admin-preview-thumb"
                          />
                        )}
                        <div style={{ flex: 1, minWidth: '180px' }}>
                          <input
                            className="admin-input"
                            style={{ marginBottom: '0.55rem' }}
                            value={siteContent.personalInfo.profileImage}
                            onChange={(e) => updatePersonalField('profileImage', e.target.value)}
                            placeholder="Image URL"
                          />
                          <label className="admin-btn admin-btn--secondary admin-btn--sm">
                            <Upload size={14} />
                            <span>
                              {uploadingField === 'profile' ? 'Uploading...' : 'Upload Photo'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              disabled={uploadingField === 'profile'}
                              onChange={(e) =>
                                handleUpload(e.target.files?.[0], 'profile', (url) => {
                                  const next = {
                                    ...siteContent,
                                    personalInfo: {
                                      ...siteContent.personalInfo,
                                      profileImage: url,
                                    },
                                  };
                                  setSiteContent(next);
                                  return next;
                                })
                              }
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="admin-subcard">
                      <div className="admin-subcard__head">
                        <h3 className="admin-subcard__title">Resume PDF (Cloudinary)</h3>
                      </div>
                      <div className="admin-upload-box">
                        <div style={{ flex: 1 }}>
                          <input
                            className="admin-input"
                            style={{ marginBottom: '0.55rem' }}
                            value={siteContent.personalInfo.resumeUrl}
                            onChange={(e) => updatePersonalField('resumeUrl', e.target.value)}
                            placeholder="Resume PDF URL"
                          />
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <label className="admin-btn admin-btn--secondary admin-btn--sm">
                              <Upload size={14} />
                              <span>
                                {uploadingField === 'resume' ? 'Uploading...' : 'Upload PDF'}
                              </span>
                              <input
                                type="file"
                                accept="application/pdf"
                                hidden
                                disabled={uploadingField === 'resume'}
                                onChange={(e) =>
                                  handleUpload(e.target.files?.[0], 'resume', (url, name) => {
                                    const safeName = normalizePdfFileName(
                                      name || siteContent.personalInfo.resumeFileName
                                    );
                                    const next = {
                                      ...siteContent,
                                      personalInfo: {
                                        ...siteContent.personalInfo,
                                        resumeUrl: url,
                                        resumeFileName: safeName,
                                      },
                                    };
                                    setSiteContent(next);
                                    return next;
                                  })
                                }
                              />
                            </label>
                            {siteContent.personalInfo.resumeUrl && (
                              <a
                                href={siteContent.personalInfo.resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="admin-btn admin-btn--secondary admin-btn--sm"
                                onClick={(event) =>
                                  handleResumeDownload({
                                    event,
                                    url: siteContent.personalInfo.resumeUrl,
                                    fileName: siteContent.personalInfo.resumeFileName,
                                    previewInline: true,
                                  })
                                }
                              >
                                <ExternalLink size={14} />
                                <span>Preview</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {activeTab === 'about' && (
                <form onSubmit={handleSaveSiteContent}>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">About Me Section</h2>
                      <p className="admin-panel__desc">
                        Update your introduction statement, story paragraphs, and key academic facts.
                      </p>
                    </div>
                    <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                      <Save size={15} />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>

                  <div className="admin-grid-2">
                    <div className="admin-form-group">
                      <label className="admin-label">Eyebrow</label>
                      <input
                        className="admin-input"
                        value={siteContent.about.eyebrow}
                        onChange={(e) =>
                          setSiteContent((prev) => ({
                            ...prev,
                            about: { ...prev.about, eyebrow: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Section Heading</label>
                      <input
                        className="admin-input"
                        value={siteContent.about.heading}
                        onChange={(e) =>
                          setSiteContent((prev) => ({
                            ...prev,
                            about: { ...prev.about, heading: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-label">Lead Statement</label>
                    <input
                      className="admin-input"
                      value={siteContent.about.leadStatement}
                      onChange={(e) =>
                        setSiteContent((prev) => ({
                          ...prev,
                          about: { ...prev.about, leadStatement: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div className="admin-subcard">
                    <div className="admin-subcard__head">
                      <h3 className="admin-subcard__title">Paragraphs</h3>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() =>
                          setSiteContent((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              paragraphs: [...prev.about.paragraphs, ''],
                            },
                          }))
                        }
                      >
                        <Plus size={14} />
                        <span>Add Paragraph</span>
                      </button>
                    </div>
                    {(siteContent.about.paragraphs || []).map((para, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.65rem' }}>
                        <textarea
                          className="admin-textarea"
                          style={{ minHeight: '72px' }}
                          value={para}
                          onChange={(e) => {
                            const next = [...siteContent.about.paragraphs];
                            next[idx] = e.target.value;
                            setSiteContent((prev) => ({
                              ...prev,
                              about: { ...prev.about, paragraphs: next },
                            }));
                          }}
                        />
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setSiteContent((prev) => ({
                              ...prev,
                              about: {
                                ...prev.about,
                                paragraphs: prev.about.paragraphs.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="admin-subcard">
                    <div className="admin-subcard__head">
                      <h3 className="admin-subcard__title">Summary Rows</h3>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() =>
                          setSiteContent((prev) => ({
                            ...prev,
                            about: {
                              ...prev.about,
                              highlights: [
                                ...prev.about.highlights,
                                { id: `row-${Date.now()}`, label: 'Label', value: 'Value', icon: 'Code2' },
                              ],
                            },
                          }))
                        }
                      >
                        <Plus size={14} />
                        <span>Add Row</span>
                      </button>
                    </div>
                    {(siteContent.about.highlights || []).map((row, idx) => (
                      <div key={row.id || idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: '0.6rem', marginBottom: '0.6rem' }}>
                        <input
                          className="admin-input"
                          value={row.label}
                          placeholder="Label"
                          onChange={(e) => {
                            const next = [...siteContent.about.highlights];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setSiteContent((prev) => ({
                              ...prev,
                              about: { ...prev.about, highlights: next },
                            }));
                          }}
                        />
                        <input
                          className="admin-input"
                          value={row.value}
                          placeholder="Value"
                          onChange={(e) => {
                            const next = [...siteContent.about.highlights];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setSiteContent((prev) => ({
                              ...prev,
                              about: { ...prev.about, highlights: next },
                            }));
                          }}
                        />
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setSiteContent((prev) => ({
                              ...prev,
                              about: {
                                ...prev.about,
                                highlights: prev.about.highlights.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </form>
              )}

              {activeTab === 'skills' && (
                <form onSubmit={handleSaveSiteContent}>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">Technical Skills</h2>
                      <p className="admin-panel__desc">
                        Manage skill groups and comma-separated skills displayed in each category.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() =>
                          setSiteContent((prev) => ({
                            ...prev,
                            skills: [
                              ...prev.skills,
                              {
                                id: `cat-${Date.now()}`,
                                title: 'New Category',
                                description: 'Brief category summary',
                                skills: ['Skill 1'],
                              },
                            ],
                          }))
                        }
                      >
                        <Plus size={15} />
                        <span>Add Group</span>
                      </button>
                      <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                        <Save size={15} />
                        <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  </div>

                  {siteContent.skills.map((cat, idx) => (
                    <div key={cat.id || idx} className="admin-subcard">
                      <div className="admin-subcard__head">
                        <h3 className="admin-subcard__title">{cat.title || `Group ${idx + 1}`}</h3>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setSiteContent((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="admin-grid-2">
                        <div className="admin-form-group">
                          <label className="admin-label">Category Title</label>
                          <input
                            className="admin-input"
                            value={cat.title}
                            onChange={(e) => {
                              const next = [...siteContent.skills];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setSiteContent((prev) => ({ ...prev, skills: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Skills (comma separated)</label>
                          <input
                            className="admin-input"
                            value={(cat.skills || []).join(', ')}
                            onChange={(e) => {
                              const next = [...siteContent.skills];
                              next[idx] = {
                                ...next[idx],
                                skills: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                              setSiteContent((prev) => ({ ...prev, skills: next }));
                            }}
                          />
                        </div>
                      </div>
                      <div className="admin-form-group" style={{ marginBottom: 0 }}>
                        <label className="admin-label">Description</label>
                        <input
                          className="admin-input"
                          value={cat.description}
                          onChange={(e) => {
                            const next = [...siteContent.skills];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setSiteContent((prev) => ({ ...prev, skills: next }));
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </form>
              )}

              {activeTab === 'projects' && (
                <div>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">Featured Projects (Supabase CRUD)</h2>
                      <p className="admin-panel__desc">
                        Add, reorder, publish/unpublish, edit, and upload screenshots to Cloudinary.
                      </p>
                    </div>
                    {projectForm.id && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() => setProjectForm(EMPTY_PROJECT_FORM)}
                      >
                        <Plus size={15} />
                        <span>New Project</span>
                      </button>
                    )}
                  </div>

                  <div className="admin-project-list">
                    {projects.map((project) => (
                      <div key={project.id} className="admin-project-item">
                        <img
                          src={project.image || '/images/project-interview.svg'}
                          alt={project.title}
                          className="admin-project-item__img"
                        />
                        <div>
                          <h3 className="admin-project-item__title">
                            <span>{project.title}</span>
                            <span
                              className={`admin-badge ${
                                project.isPublished ? '' : 'admin-badge--draft'
                              }`}
                            >
                              {project.isPublished ? 'Published' : 'Hidden'}
                            </span>
                            <span className="admin-badge">Order: {project.displayOrder ?? 0}</span>
                          </h3>
                          <p className="admin-project-item__meta">
                            {project.category} • {(project.technologies || []).join(', ')}
                          </p>
                        </div>
                        <div className="admin-project-item__actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() => startEditingProject(project)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() => handleToggleProjectPublish(project)}
                          >
                            {project.isPublished ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() => handleDeleteProject(project)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form className="admin-subcard" onSubmit={handleSubmitProject}>
                    <div className="admin-subcard__head">
                      <h3 className="admin-subcard__title">
                        {projectForm.id ? `Editing: ${projectForm.title}` : 'Add New Project'}
                      </h3>
                    </div>

                    <div className="admin-grid-2">
                      <div className="admin-form-group">
                        <label className="admin-label">Project Title</label>
                        <input
                          required
                          className="admin-input"
                          value={projectForm.title}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, title: e.target.value }))
                          }
                        />
                      </div>
                      <div className="admin-form-group">
                        <label className="admin-label">Category</label>
                        <input
                          className="admin-input"
                          value={projectForm.category}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, category: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className="admin-form-group">
                      <label className="admin-label">Description</label>
                      <textarea
                        required
                        className="admin-textarea"
                        value={projectForm.description}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                      />
                    </div>

                    <div className="admin-grid-2">
                      <div className="admin-form-group">
                        <label className="admin-label">Technologies (comma separated)</label>
                        <input
                          className="admin-input"
                          placeholder="React.js, Node.js, Express.js, Supabase"
                          value={projectForm.technologiesText}
                          onChange={(e) =>
                            setProjectForm((prev) => ({
                              ...prev,
                              technologiesText: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="admin-form-group">
                        <label className="admin-label">Display Order</label>
                        <input
                          type="number"
                          min={0}
                          className="admin-input"
                          value={projectForm.displayOrder}
                          onChange={(e) =>
                            setProjectForm((prev) => ({
                              ...prev,
                              displayOrder: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="admin-form-group">
                        <label className="admin-label">GitHub Repository URL</label>
                        <input
                          className="admin-input"
                          placeholder="https://github.com/..."
                          value={projectForm.githubUrl}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, githubUrl: e.target.value }))
                          }
                        />
                      </div>
                      <div className="admin-form-group">
                        <label className="admin-label">Live Demo URL</label>
                        <input
                          className="admin-input"
                          placeholder="https://..."
                          value={projectForm.liveDemoUrl}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, liveDemoUrl: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className="admin-form-group">
                      <label className="admin-label">Screenshot / Preview Image (Cloudinary)</label>
                      <div className="admin-upload-box">
                        {projectForm.image && (
                          <img
                            src={projectForm.image}
                            alt="Project preview"
                            className="admin-preview-thumb"
                          />
                        )}
                        <input
                          className="admin-input"
                          style={{ flex: 1, minWidth: '200px' }}
                          value={projectForm.image}
                          onChange={(e) =>
                            setProjectForm((prev) => ({ ...prev, image: e.target.value }))
                          }
                        />
                        <label className="admin-btn admin-btn--secondary admin-btn--sm">
                          <Upload size={14} />
                          <span>
                            {uploadingField === 'project' ? 'Uploading...' : 'Upload Image'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={uploadingField === 'project'}
                            onChange={(e) =>
                              handleUpload(e.target.files?.[0], 'project', (url) => {
                                setProjectForm((prev) => ({ ...prev, image: url }));
                                return null;
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        marginTop: '1rem',
                      }}
                    >
                      <label className="admin-checkbox-row">
                        <input
                          type="checkbox"
                          checked={projectForm.isPublished}
                          onChange={(e) =>
                            setProjectForm((prev) => ({
                              ...prev,
                              isPublished: e.target.checked,
                            }))
                          }
                        />
                        <span>Published on live portfolio</span>
                      </label>

                      <button
                        type="submit"
                        disabled={saving}
                        className="admin-btn admin-btn--primary"
                      >
                        <Save size={15} />
                        <span>
                          {saving
                            ? 'Saving...'
                            : projectForm.id
                              ? 'Update Project'
                              : 'Create Project'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'education' && (
                <form onSubmit={handleSaveSiteContent}>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">Education Timeline</h2>
                      <p className="admin-panel__desc">
                        Manage institutions, degrees, CGPA, and key academic highlights.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() =>
                          setSiteContent((prev) => ({
                            ...prev,
                            education: [
                              ...prev.education,
                              {
                                id: `edu-${Date.now()}`,
                                institution: 'New Institution',
                                degree: 'Degree',
                                branch: 'Branch / Major',
                                cgpa: '',
                                status: 'Completed',
                                highlights: [],
                              },
                            ],
                          }))
                        }
                      >
                        <Plus size={15} />
                        <span>Add Entry</span>
                      </button>
                      <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                        <Save size={15} />
                        <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  </div>

                  {siteContent.education.map((edu, idx) => (
                    <div key={edu.id || idx} className="admin-subcard">
                      <div className="admin-subcard__head">
                        <h3 className="admin-subcard__title">{edu.institution}</h3>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setSiteContent((prev) => ({
                              ...prev,
                              education: prev.education.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="admin-grid-2">
                        <div className="admin-form-group">
                          <label className="admin-label">Institution</label>
                          <input
                            className="admin-input"
                            value={edu.institution}
                            onChange={(e) => {
                              const next = [...siteContent.education];
                              next[idx] = { ...next[idx], institution: e.target.value };
                              setSiteContent((prev) => ({ ...prev, education: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Status / Period</label>
                          <input
                            className="admin-input"
                            value={edu.status}
                            onChange={(e) => {
                              const next = [...siteContent.education];
                              next[idx] = { ...next[idx], status: e.target.value };
                              setSiteContent((prev) => ({ ...prev, education: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Degree</label>
                          <input
                            className="admin-input"
                            value={edu.degree}
                            onChange={(e) => {
                              const next = [...siteContent.education];
                              next[idx] = { ...next[idx], degree: e.target.value };
                              setSiteContent((prev) => ({ ...prev, education: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Branch</label>
                          <input
                            className="admin-input"
                            value={edu.branch}
                            onChange={(e) => {
                              const next = [...siteContent.education];
                              next[idx] = { ...next[idx], branch: e.target.value };
                              setSiteContent((prev) => ({ ...prev, education: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">CGPA / Score</label>
                          <input
                            className="admin-input"
                            value={edu.cgpa}
                            onChange={(e) => {
                              const next = [...siteContent.education];
                              next[idx] = { ...next[idx], cgpa: e.target.value };
                              setSiteContent((prev) => ({ ...prev, education: next }));
                            }}
                          />
                        </div>
                      </div>
                      <div className="admin-form-group" style={{ marginBottom: 0 }}>
                        <label className="admin-label">Highlights (one per line)</label>
                        <textarea
                          className="admin-textarea"
                          value={(edu.highlights || []).join('\n')}
                          onChange={(e) => {
                            const next = [...siteContent.education];
                            next[idx] = {
                              ...next[idx],
                              highlights: e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean),
                            };
                            setSiteContent((prev) => ({ ...prev, education: next }));
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </form>
              )}

              {activeTab === 'achievements' && (
                <form onSubmit={handleSaveSiteContent}>
                  <div className="admin-panel__head">
                    <div>
                      <h2 className="admin-panel__title">Achievements</h2>
                      <p className="admin-panel__desc">
                        Highlight verified competition results, metrics, and context.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() =>
                          setSiteContent((prev) => ({
                            ...prev,
                            achievements: [
                              ...prev.achievements,
                              {
                                id: `ach-${Date.now()}`,
                                title: 'New Achievement',
                                result: 'Describe outcome',
                                metric: 'Rank',
                                metricLabel: 'Scale',
                                context: 'Competition / Organization',
                              },
                            ],
                          }))
                        }
                      >
                        <Plus size={15} />
                        <span>Add Achievement</span>
                      </button>
                      <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                        <Save size={15} />
                        <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  </div>

                  {siteContent.achievements.map((item, idx) => (
                    <div key={item.id || idx} className="admin-subcard">
                      <div className="admin-subcard__head">
                        <h3 className="admin-subcard__title">{item.title}</h3>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setSiteContent((prev) => ({
                              ...prev,
                              achievements: prev.achievements.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="admin-grid-2">
                        <div className="admin-form-group">
                          <label className="admin-label">Title</label>
                          <input
                            className="admin-input"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...siteContent.achievements];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setSiteContent((prev) => ({ ...prev, achievements: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Context / Event Type</label>
                          <input
                            className="admin-input"
                            value={item.context}
                            onChange={(e) => {
                              const next = [...siteContent.achievements];
                              next[idx] = { ...next[idx], context: e.target.value };
                              setSiteContent((prev) => ({ ...prev, achievements: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Metric Highlight (e.g. 10th Rank)</label>
                          <input
                            className="admin-input"
                            value={item.metric}
                            onChange={(e) => {
                              const next = [...siteContent.achievements];
                              next[idx] = { ...next[idx], metric: e.target.value };
                              setSiteContent((prev) => ({ ...prev, achievements: next }));
                            }}
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-label">Metric Label (e.g. Among 350+ Teams)</label>
                          <input
                            className="admin-input"
                            value={item.metricLabel}
                            onChange={(e) => {
                              const next = [...siteContent.achievements];
                              next[idx] = { ...next[idx], metricLabel: e.target.value };
                              setSiteContent((prev) => ({ ...prev, achievements: next }));
                            }}
                          />
                        </div>
                      </div>
                      <div className="admin-form-group" style={{ marginBottom: 0 }}>
                        <label className="admin-label">Result Statement</label>
                        <input
                          className="admin-input"
                          value={item.result}
                          onChange={(e) => {
                            const next = [...siteContent.achievements];
                            next[idx] = { ...next[idx], result: e.target.value };
                            setSiteContent((prev) => ({ ...prev, achievements: next }));
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </form>
              )}

              {activeTab === 'contact' && (
                <div>
                  <form onSubmit={handleSaveSiteContent}>
                    <div className="admin-panel__head">
                      <div>
                        <h2 className="admin-panel__title">Contact Section & Inbox</h2>
                        <p className="admin-panel__desc">
                          Update public contact wording and read messages stored in Supabase.
                        </p>
                      </div>
                      <button type="submit" disabled={saving} className="admin-btn admin-btn--primary">
                        <Save size={15} />
                        <span>{saving ? 'Saving...' : 'Save Contact Copy'}</span>
                      </button>
                    </div>

                    <div className="admin-grid-2">
                      <div className="admin-form-group">
                        <label className="admin-label">Eyebrow</label>
                        <input
                          className="admin-input"
                          value={siteContent.contact.eyebrow}
                          onChange={(e) =>
                            setSiteContent((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, eyebrow: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="admin-form-group">
                        <label className="admin-label">Heading</label>
                        <input
                          className="admin-input"
                          value={siteContent.contact.heading}
                          onChange={(e) =>
                            setSiteContent((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, heading: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="admin-form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="admin-label">Invitation Copy</label>
                      <textarea
                        className="admin-textarea"
                        value={siteContent.contact.invitation}
                        onChange={(e) =>
                          setSiteContent((prev) => ({
                            ...prev,
                            contact: { ...prev.contact, invitation: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </form>

                  <div className="admin-subcard">
                    <div className="admin-subcard__head">
                      <h3 className="admin-subcard__title">
                        Received Contact Messages ({messages.length})
                      </h3>
                    </div>

                    {messages.length === 0 ? (
                      <p style={{ margin: 0, color: '#D9E4E0', fontSize: '0.9rem' }}>
                        No visitor messages yet. Submissions from the public contact form appear
                        here automatically.
                      </p>
                    ) : (
                      <div className="admin-message-list">
                        {messages.map((msg) => (
                          <article key={msg.id} className="admin-message-card">
                            <div className="admin-message-card__top">
                              <div>
                                <div className="admin-message-card__sender">{msg.name}</div>
                                <a
                                  href={`mailto:${msg.email}`}
                                  className="admin-message-card__email"
                                >
                                  {msg.email}
                                </a>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span className="admin-message-card__date">
                                  {new Date(msg.createdAt).toLocaleString()}
                                </span>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--danger admin-btn--sm"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  aria-label={`Delete message from ${msg.name}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                            {msg.subject && (
                              <p className="admin-message-card__subject">{msg.subject}</p>
                            )}
                            <p className="admin-message-card__body">{msg.message}</p>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </section>
  );
}
