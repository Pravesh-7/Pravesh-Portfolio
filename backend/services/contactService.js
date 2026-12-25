import { requireSupabaseClient } from '../config/supabaseClient.js';
import { AppError } from '../middleware/errorHandler.js';

export const createContactMessage = async ({ name, email, subject = '', message }) => {
  const supabase = requireSupabaseClient();

  const payload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
  };

  const { data, error } = await supabase
    .from('contact_messages')
    .insert(payload)
    .select('id, name, email, subject, message, created_at')
    .single();

  if (error) {
    throw new AppError(
      'Unable to save your message right now. Please try again shortly.',
      500,
      'CONTACT_SAVE_FAILED',
      error.message
    );
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
    createdAt: data.created_at,
  };
};

export const listContactMessages = async ({ limit = 50 } = {}) => {
  const supabase = requireSupabaseClient();

  const { data, error } = await supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new AppError(
      'Failed to load contact messages.',
      500,
      'MESSAGES_FETCH_FAILED',
      error.message
    );
  }

  return (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject || '',
    message: row.message,
    createdAt: row.created_at,
  }));
};

export const deleteContactMessage = async (id) => {
  const supabase = requireSupabaseClient();

  const { data, error } = await supabase
    .from('contact_messages')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new AppError(
      'Failed to delete contact message.',
      500,
      'MESSAGE_DELETE_FAILED',
      error.message
    );
  }

  if (!data) {
    throw new AppError('Contact message not found.', 404, 'MESSAGE_NOT_FOUND');
  }

  return { id: data.id };
};
