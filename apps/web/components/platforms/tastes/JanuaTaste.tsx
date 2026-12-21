'use client';

import { useState } from 'react';
import pv from '@/components/garden/previews.module.css';

const TABS = ['JavaScript', 'Python', 'Go'] as const;

const CODE_SNIPPETS: Record<(typeof TABS)[number], string[]> = {
  JavaScript: [
    'import { Janua } from "@janua/sdk";',
    '',
    'const janua = new Janua({',
    '  domain: "auth.yourapp.com",',
    '});',
    '',
    'const { user, token } = await janua',
    '  .signIn({ email, password });',
  ],
  Python: [
    'from janua import JanuaClient',
    '',
    'janua = JanuaClient(',
    '    domain="auth.yourapp.com"',
    ')',
    '',
    'result = janua.sign_in(',
    '    email=email, password=password',
    ')',
  ],
  Go: [
    'import "github.com/janua/go-sdk"',
    '',
    'client := janua.NewClient(',
    '  janua.WithDomain("auth.yourapp.com"),',
    ')',
    '',
    'user, token, err := client.',
    '  SignIn(ctx, email, password)',
  ],
};

/**
 * A drawing of Janua's sign-in box beside its SDK code, on one sign. The
 * language tabs are the one thing a visitor can change: they switch the code
 * shown. A client component for that reason only.
 */
export function JanuaTaste() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('JavaScript');

  return (
    <div className={`${pv.preview} ${pv.parts}`}>
      {/* Login widget, drawn: its fields and buttons do nothing */}
      <div className={pv.fill}>
        <h3 className={pv.name}>Sign in</h3>
        <div>
          <label className={pv.fieldLabel}>Email</label>
          <div className={pv.field}>user@company.com</div>
        </div>
        <div>
          <label className={pv.fieldLabel}>Password</label>
          <div className={pv.field}>&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;</div>
        </div>
        <div className={pv.mockButton} aria-hidden="true">
          Sign in with Passkey
        </div>
        <div>
          <span className={pv.mockLink}>Continue with SSO</span>
        </div>
        <div className={`${pv.small} ${pv.ruledAbove}`}>
          <span>
            Powered by <strong>Janua</strong>
          </span>
        </div>
      </div>

      {/* SDK code tabs */}
      <div className={pv.fill}>
        <div className={pv.tabs} role="tablist">
          {TABS.map(tab => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={pv.tab}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className={pv.code} role="tabpanel" aria-label={`${activeTab} code example`}>
          {CODE_SNIPPETS[activeTab].map((line, i) => (
            <div key={i}>{line === '' ? <br /> : <span>{line}</span>}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
