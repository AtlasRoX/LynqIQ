import { getSupabaseClient } from '@/lib/supabase-client';

const supabase = getSupabaseClient();

export const TABLE_NAMES = {
  PRODUCTS: 'products',
  CUSTOMERS: 'customers',
  SALES: 'sales',
  COSTS: 'costs',
  PRO_SETTINGS: 'pro_settings',
  COACH_CARDS: 'coach_cards',
  FRAUD_SIGNALS: 'fraud_signals',
  CATEGORIES: 'categories',
  KEY_VALUE: 'key_value',
  ANOMALIES: 'anomalies',
};

export async function set(key: string, value: any): Promise<void> {
  const { error } = await supabase.from(TABLE_NAMES.KEY_VALUE).upsert({ id: key, value: JSON.stringify(value) });
  if (error) {
    console.error('[Supabase] Error setting value:', error);
    throw error;
  }
}

export async function get(key: string): Promise<any> {
  const { data, error } = await supabase.from(TABLE_NAMES.KEY_VALUE).select('value').eq('id', key).single();
  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    console.error('[Supabase] Error getting value:', error);
    throw error;
  }
  return data ? JSON.parse(data.value) : null;
}

export async function addToStore<T>(tableName: string, item: T): Promise<void> {
  const { error } = await supabase.from(tableName).insert(item as any);
  if (error) {
    console.error(`[Supabase] Error adding to ${tableName}:`, error);
    throw error;
  }
}

export async function updateInStore<T>(tableName: string, item: T & { id: any }): Promise<void> {
  const { error } = await supabase.from(tableName).update(item as any).eq('id', item.id);
  if (error) {
    console.error(`[Supabase] Error updating in ${tableName}:`, error);
    throw error;
  }
}

export async function deleteFromStore(tableName: string, id: string): Promise<void> {
  const { error } = await supabase.from(tableName).delete().eq('id', id);
  if (error) {
    console.error(`[Supabase] Error deleting from ${tableName}:`, error);
    throw error;
  }
}

export async function getAllFromStore<T>(tableName: string): Promise<T[]> {
  const { data, error } = await supabase.from(tableName).select('*');
  if (error) {
    console.error(`[Supabase] Error getting all from ${tableName}:`, error);
    throw error;
  }
  return data as T[];
}


