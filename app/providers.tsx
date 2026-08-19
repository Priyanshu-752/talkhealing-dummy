'use client';

import { useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AppShell } from '@/components/talk/app-shell';
import { i18nx } from '@/i18n';
import { RootStore, RootStoreProvider, setupRootStore } from '@/models';

const googleOAuthProviderClientId =
  '115727969785-dr3gd9rpagos187jq3mg8gphbe3hb0ds.apps.googleusercontent.com';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [rootStore, setRootStore] = useState<RootStore | undefined>(undefined);

  useEffect(() => {
    setupRootStore().then(setRootStore);
  }, []);

  if (!rootStore) return null;

  if (rootStore.i18nStore.appLanguage) {
    i18nx.locale = rootStore.i18nStore.appLanguage;
  } else {
    rootStore.i18nStore.setSystemDefault();
  }

  return (
    <div dir={rootStore.i18nStore.isRTL ? 'rtl' : 'ltr'}>
      <GoogleOAuthProvider clientId={googleOAuthProviderClientId}>
        <RootStoreProvider value={rootStore}>
          <AppShell>{children}</AppShell>
        </RootStoreProvider>
      </GoogleOAuthProvider>
    </div>
  );
}
