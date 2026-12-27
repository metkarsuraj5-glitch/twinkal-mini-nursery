import { DEFAULT_WHATSAPP_CONTACTS } from '../constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { validateWhatsAppNumber } from '../lib/whatsapp';
import type { WhatsAppContact } from '../types';

function normalizeContact(row: Record<string, unknown>): WhatsAppContact {
  return {
    id: String(row.id),
    name_en: String(row.name_en ?? ''),
    name_mr: String(row.name_mr ?? row.name_en ?? ''),
    whatsapp_number: String(row.whatsapp_number ?? ''),
    is_active: Boolean(row.is_active),
    is_default: Boolean(row.is_default),
    sort_order: Number(row.sort_order ?? 0),
    created_at:
      typeof row.created_at === 'string' ? row.created_at : undefined,
    updated_at:
      typeof row.updated_at === 'string' ? row.updated_at : undefined,
  };
}

export async function fetchActiveContactsPublic(): Promise<{
  contacts: WhatsAppContact[];
  fromSupabase: boolean;
  error: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      contacts: DEFAULT_WHATSAPP_CONTACTS.filter((c) => c.is_active),
      fromSupabase: false,
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('whatsapp_contacts')
    .select(
      'id, name_en, name_mr, whatsapp_number, is_active, is_default, sort_order, created_at, updated_at'
    )
    .eq('is_active', true)
    .order('is_default', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('name_en', { ascending: true });

  if (error) {
    return {
      contacts: DEFAULT_WHATSAPP_CONTACTS.filter((c) => c.is_active),
      fromSupabase: false,
      error: error.message,
    };
  }

  const validContacts = (data ?? [])
    .map((row) => normalizeContact(row as unknown as Record<string, unknown>))
    .filter((c) => validateWhatsAppNumber(c.whatsapp_number).valid);

  return {
    contacts: validContacts,
    fromSupabase: true,
    error: null,
  };
}

/* ==================== ADMIN OPERATIONS (PROTECTED BY RLS) ==================== */

export async function fetchAllContactsAdmin(): Promise<WhatsAppContact[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('whatsapp_contacts')
    .select('*')
    .order('is_default', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    normalizeContact(row as unknown as Record<string, unknown>)
  );
}

export interface SaveWhatsAppContactInput {
  id?: string;
  name_en: string;
  name_mr: string;
  whatsapp_number: string;
  is_active: boolean;
  is_default: boolean;
  sort_order: number;
}

export async function saveContactAdmin(
  input: SaveWhatsAppContactInput
): Promise<WhatsAppContact> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const cleanNameEn = input.name_en.trim();
  const cleanNameMr = input.name_mr.trim() || cleanNameEn;

  if (!cleanNameEn) {
    throw new Error('Contact name is required.');
  }

  const phoneCheck = validateWhatsAppNumber(input.whatsapp_number);
  if (!phoneCheck.valid) {
    throw new Error(phoneCheck.error || 'Invalid WhatsApp phone number.');
  }

  // Enforce: default contact MUST be active
  const nextIsActive = input.is_default ? true : Boolean(input.is_active);
  const nextIsDefault = Boolean(input.is_default);

  // If promoting this contact to default, clear any existing default first to satisfy unique index
  if (nextIsDefault) {
    const clearQuery = supabase
      .from('whatsapp_contacts')
      .update({ is_default: false })
      .eq('is_default', true);
    const { error: clearErr } = input.id
      ? await clearQuery.neq('id', input.id)
      : await clearQuery;
    if (clearErr) {
      throw new Error(clearErr.message);
    }
  }

  const dbPayload = {
    name_en: cleanNameEn,
    name_mr: cleanNameMr,
    whatsapp_number: phoneCheck.normalized,
    is_active: nextIsActive,
    is_default: nextIsDefault,
    sort_order: Number(input.sort_order) || 0,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('whatsapp_contacts')
      .update(dbPayload)
      .eq('id', input.id)
      .select()
      .single();
    if (error) {
      if (error.message.includes('duplicate') || error.code === '23505') {
        throw new Error(
          'A contact with this WhatsApp number already exists.'
        );
      }
      throw new Error(error.message);
    }
    return normalizeContact(data as unknown as Record<string, unknown>);
  }

  const { data, error } = await supabase
    .from('whatsapp_contacts')
    .insert(dbPayload)
    .select()
    .single();
  if (error) {
    if (error.message.includes('duplicate') || error.code === '23505') {
      throw new Error('A contact with this WhatsApp number already exists.');
    }
    throw new Error(error.message);
  }
  return normalizeContact(data as unknown as Record<string, unknown>);
}

export async function setDefaultContactAdmin(targetId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Primary: atomic server-side SECURITY DEFINER RPC
  const { error: rpcError } = await supabase.rpc(
    'set_default_whatsapp_contact',
    { target_id: targetId }
  );
  if (!rpcError) return;

  // Fallback sequence if user migrated table before adding RPC
  const { error: clearErr } = await supabase
    .from('whatsapp_contacts')
    .update({ is_default: false })
    .eq('is_default', true)
    .neq('id', targetId);
  if (clearErr) throw new Error(clearErr.message);

  const { error: setErr } = await supabase
    .from('whatsapp_contacts')
    .update({ is_default: true, is_active: true })
    .eq('id', targetId);
  if (setErr) throw new Error(setErr.message);
}

export async function toggleContactActiveAdmin(
  contact: WhatsAppContact,
  allContacts: WhatsAppContact[],
  nextActive: boolean
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const updates: { is_active: boolean; is_default?: boolean } = {
    is_active: nextActive,
  };

  // Database CHECK forbids (is_default = true AND is_active = false)
  if (!nextActive && contact.is_default) {
    updates.is_default = false;
  }

  const { error } = await supabase
    .from('whatsapp_contacts')
    .update(updates)
    .eq('id', contact.id);
  if (error) throw new Error(error.message);

  // If the disabled contact was default, promote another active contact automatically
  if (!nextActive && contact.is_default) {
    const replacement = allContacts.find(
      (c) => c.id !== contact.id && c.is_active
    );
    if (replacement) {
      await setDefaultContactAdmin(replacement.id);
    }
  }
}

export async function deleteContactAdmin(
  contact: WhatsAppContact,
  allContacts: WhatsAppContact[]
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('whatsapp_contacts')
    .delete()
    .eq('id', contact.id);
  if (error) throw new Error(error.message);

  // Promote the next active contact if we deleted the default
  if (contact.is_default) {
    const replacement = allContacts.find(
      (c) => c.id !== contact.id && c.is_active
    );
    if (replacement) {
      await setDefaultContactAdmin(replacement.id);
    }
  }
}
