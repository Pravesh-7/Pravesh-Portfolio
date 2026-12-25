import { isSupabaseConfigured, requireSupabaseClient } from '../config/supabaseClient.js';
import { DEFAULT_PROJECTS, DEFAULT_SITE_CONTENT } from '../data/defaultPortfolioContent.js';
import { AppError } from '../middleware/errorHandler.js';

const SITE_CONTENT_KEY = 'site_content';

const isMissingRelationOrColumnError = (error) => {
  const code = error?.code || '';
  const message = (error?.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    code === '42703' ||
    code === 'PGRST204' ||
    message.includes('does not exist') ||
    message.includes('could not find the table') ||
    message.includes('schema cache')
  );
};

const mergeSiteContent = (incoming = {}) => ({
  personalInfo: {
    ...DEFAULT_SITE_CONTENT.personalInfo,
    ...(incoming.personalInfo || {}),
    socials: {
      ...DEFAULT_SITE_CONTENT.personalInfo.socials,
      ...(incoming.personalInfo?.socials || {}),
    },
  },
  about: {
    ...DEFAULT_SITE_CONTENT.about,
    ...(incoming.about || {}),
    paragraphs: Array.isArray(incoming.about?.paragraphs)
      ? incoming.about.paragraphs
      : DEFAULT_SITE_CONTENT.about.paragraphs,
    highlights: Array.isArray(incoming.about?.highlights)
      ? incoming.about.highlights
      : DEFAULT_SITE_CONTENT.about.highlights,
  },
  skills: Array.isArray(incoming.skills)
    ? incoming.skills
    : DEFAULT_SITE_CONTENT.skills,
  education: Array.isArray(incoming.education)
    ? incoming.education
    : DEFAULT_SITE_CONTENT.education,
  achievements: Array.isArray(incoming.achievements)
    ? incoming.achievements
    : DEFAULT_SITE_CONTENT.achievements,
  contact: {
    ...DEFAULT_SITE_CONTENT.contact,
    ...(incoming.contact || {}),
  },
});

const mapProjectRow = (row) => ({
  id: row.id,
  title: row.title,
  category: row.category || 'Full-Stack Application',
  description: row.description,
  technologies: Array.isArray(row.tech_stack) ? row.tech_stack : [],
  githubUrl: row.github_url || '',
  liveDemoUrl: row.live_url || '',
  image: row.image_url || '',
  imageAlt: `${row.title} preview`,
  isPublished: row.is_published !== false,
  displayOrder: Number.isFinite(row.display_order) ? row.display_order : 0,
  createdAt: row.created_at || null,
  updatedAt: row.updated_at || null,
});

const toProjectPayload = (input = {}) => {
  const payload = {};

  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.category !== undefined) payload.category = input.category.trim();
  if (input.description !== undefined) payload.description = input.description.trim();
  if (input.technologies !== undefined) {
    payload.tech_stack = Array.isArray(input.technologies)
      ? input.technologies.map((item) => String(item).trim()).filter(Boolean)
      : [];
  }
  if (input.githubUrl !== undefined) payload.github_url = input.githubUrl.trim();
  if (input.liveDemoUrl !== undefined) payload.live_url = input.liveDemoUrl.trim();
  if (input.image !== undefined) payload.image_url = input.image.trim();
  if (input.isPublished !== undefined) payload.is_published = Boolean(input.isPublished);
  if (input.displayOrder !== undefined) payload.display_order = Number(input.displayOrder) || 0;

  return payload;
};

const fetchProjectsFromDatabase = async ({ includeUnpublished = false } = {}) => {
  const supabase = requireSupabaseClient();

  let query = supabase
    .from('projects')
    .select(
      'id, title, category, description, tech_stack, github_url, live_url, image_url, is_published, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (!includeUnpublished) {
    query = query.eq('is_published', true);
  }

  let { data, error } = await query;

  if (error && isMissingRelationOrColumnError(error)) {
    let fallbackQuery = supabase
      .from('projects')
      .select('id, title, description, tech_stack, github_url, live_url, image_url, is_published, created_at, updated_at')
      .order('created_at', { ascending: true });

    if (!includeUnpublished) {
      fallbackQuery = fallbackQuery.eq('is_published', true);
    }

    const fallbackResult = await fallbackQuery;
    data = fallbackResult.data;
    error = fallbackResult.error;
  }

  if (error) {
    throw error;
  }

  return Array.isArray(data) ? data.map(mapProjectRow) : [];
};

export const getPublicPortfolio = async () => {
  if (!isSupabaseConfigured()) {
    return {
      source: 'default_fallback',
      ...mergeSiteContent(),
      projects: DEFAULT_PROJECTS,
    };
  }

  try {
    const supabase = requireSupabaseClient();

    const [{ data: settingsRow, error: settingsError }, dbProjects] = await Promise.all([
      supabase
        .from('portfolio_settings')
        .select('data, updated_at')
        .eq('key', SITE_CONTENT_KEY)
        .maybeSingle(),
      fetchProjectsFromDatabase({ includeUnpublished: false }).catch((err) => {
        if (isMissingRelationOrColumnError(err)) {
          return null;
        }
        throw err;
      }),
    ]);

    let siteContent = mergeSiteContent();
    let settingsFromDb = false;

    if (!settingsError && settingsRow?.data) {
      siteContent = mergeSiteContent(settingsRow.data);
      settingsFromDb = true;
    } else if (settingsError && !isMissingRelationOrColumnError(settingsError)) {
      throw settingsError;
    }

    const projects =
      Array.isArray(dbProjects) && dbProjects.length > 0 ? dbProjects : DEFAULT_PROJECTS;

    return {
      source: settingsFromDb || (Array.isArray(dbProjects) && dbProjects.length > 0)
        ? 'supabase'
        : 'default_fallback',
      updatedAt: settingsRow?.updated_at || null,
      ...siteContent,
      projects,
    };
  } catch (error) {
    if (isMissingRelationOrColumnError(error)) {
      return {
        source: 'default_fallback',
        ...mergeSiteContent(),
        projects: DEFAULT_PROJECTS,
      };
    }

    throw new AppError(
      'Failed to load portfolio data from database.',
      500,
      'PORTFOLIO_FETCH_FAILED',
      error.message
    );
  }
};

export const getAdminPortfolio = async () => {
  const supabase = requireSupabaseClient();

  let settingsRow = null;
  let migrationRequired = false;

  const { data, error: settingsError } = await supabase
    .from('portfolio_settings')
    .select('data, updated_at')
    .eq('key', SITE_CONTENT_KEY)
    .maybeSingle();

  if (settingsError) {
    if (isMissingRelationOrColumnError(settingsError)) {
      migrationRequired = true;
    } else {
      throw new AppError(
        'Failed to load admin portfolio settings.',
        500,
        'ADMIN_SETTINGS_FETCH_FAILED',
        settingsError.message
      );
    }
  } else {
    settingsRow = data;
  }

  let projects = [];
  try {
    projects = await fetchProjectsFromDatabase({ includeUnpublished: true });
  } catch (err) {
    if (isMissingRelationOrColumnError(err)) {
      migrationRequired = true;
    } else {
      throw new AppError(
        'Failed to load projects for admin.',
        500,
        'ADMIN_PROJECTS_FETCH_FAILED',
        err.message
      );
    }
  }

  return {
    migrationRequired,
    updatedAt: settingsRow?.updated_at || null,
    ...mergeSiteContent(settingsRow?.data || {}),
    projects,
  };
};

export const updateSiteContent = async (incomingContent) => {
  const supabase = requireSupabaseClient();
  const merged = mergeSiteContent(incomingContent);

  const { data, error } = await supabase
    .from('portfolio_settings')
    .upsert(
      {
        key: SITE_CONTENT_KEY,
        data: merged,
      },
      { onConflict: 'key' }
    )
    .select('data, updated_at')
    .single();

  if (error) {
    if (isMissingRelationOrColumnError(error)) {
      throw new AppError(
        'Database migration 002_portfolio_content_and_seed.sql has not been executed yet in Supabase SQL Editor.',
        503,
        'MIGRATION_REQUIRED',
        error.message
      );
    }

    throw new AppError(
      'Failed to save portfolio settings.',
      500,
      'SETTINGS_UPDATE_FAILED',
      error.message
    );
  }

  return {
    updatedAt: data.updated_at,
    ...mergeSiteContent(data.data),
  };
};

export const listPublicProjects = async () => {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROJECTS;
  }

  try {
    const projects = await fetchProjectsFromDatabase({ includeUnpublished: false });
    return projects.length > 0 ? projects : DEFAULT_PROJECTS;
  } catch (error) {
    if (isMissingRelationOrColumnError(error)) {
      return DEFAULT_PROJECTS;
    }
    throw new AppError(
      'Failed to load projects.',
      500,
      'PROJECTS_FETCH_FAILED',
      error.message
    );
  }
};

export const createProject = async (input) => {
  const supabase = requireSupabaseClient();
  const payload = toProjectPayload({
    category: 'Full-Stack Application',
    isPublished: true,
    displayOrder: 0,
    ...input,
  });

  let { data, error } = await supabase
    .from('projects')
    .insert(payload)
    .select('*')
    .single();

  if (error && isMissingRelationOrColumnError(error)) {
    const legacyPayload = { ...payload };
    delete legacyPayload.category;
    delete legacyPayload.display_order;

    const retry = await supabase.from('projects').insert(legacyPayload).select('*').single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new AppError('Failed to create project.', 500, 'PROJECT_CREATE_FAILED', error.message);
  }

  return mapProjectRow(data);
};

export const updateProject = async (id, input) => {
  const supabase = requireSupabaseClient();
  const payload = toProjectPayload(input);

  if (Object.keys(payload).length === 0) {
    throw new AppError('No project fields provided to update.', 400, 'EMPTY_UPDATE');
  }

  let { data, error } = await supabase
    .from('projects')
    .update(payload)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error && isMissingRelationOrColumnError(error)) {
    const legacyPayload = { ...payload };
    delete legacyPayload.category;
    delete legacyPayload.display_order;

    const retry = await supabase
      .from('projects')
      .update(legacyPayload)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new AppError('Failed to update project.', 500, 'PROJECT_UPDATE_FAILED', error.message);
  }

  if (!data) {
    throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  }

  return mapProjectRow(data);
};

export const deleteProject = async (id) => {
  const supabase = requireSupabaseClient();

  const { data, error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new AppError('Failed to delete project.', 500, 'PROJECT_DELETE_FAILED', error.message);
  }

  if (!data) {
    throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  }

  return { id: data.id };
};
