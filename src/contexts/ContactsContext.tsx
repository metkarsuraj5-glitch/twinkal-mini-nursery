import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { fetchActiveContactsPublic } from '../services/contactsService';
import type { WhatsAppContact } from '../types';

interface ContactsContextValue {
  contacts: WhatsAppContact[];
  defaultContact: WhatsAppContact | null;
  loading: boolean;
  fromSupabase: boolean;
  refreshContacts: () => Promise<void>;
}

const ContactsContext = createContext<ContactsContextValue | undefined>(
  undefined
);

export function ContactsProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromSupabase, setFromSupabase] = useState(false);

  const refreshContacts = useCallback(async () => {
    const result = await fetchActiveContactsPublic();
    setContacts(result.contacts);
    setFromSupabase(result.fromSupabase);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshContacts();

    // Refresh when tab regains focus so live changes made in Admin apply automatically
    const onFocus = () => {
      void refreshContacts();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshContacts();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshContacts]);

  const defaultContact = useMemo<WhatsAppContact | null>(() => {
    if (contacts.length === 0) return null;
    return contacts.find((c) => c.is_default) ?? contacts[0];
  }, [contacts]);

  const value = useMemo<ContactsContextValue>(
    () => ({
      contacts,
      defaultContact,
      loading,
      fromSupabase,
      refreshContacts,
    }),
    [contacts, defaultContact, loading, fromSupabase, refreshContacts]
  );

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
}

export function useContacts(): ContactsContextValue {
  const ctx = useContext(ContactsContext);
  if (!ctx) {
    throw new Error('useContacts must be used within a ContactsProvider');
  }
  return ctx;
}
