import { useState } from 'react';
import PasswordArea from 'password_textarea';

export default function App() {
  const [value, setValue] = useState('API_KEY=sk_test_12345\nSECRET=abcde');
  const [show, setShow] = useState(false);

  return (
    <main style={{ maxWidth: 540, margin: '48px auto', padding: '0 16px' }}>
      <h1>password_textarea</h1>
      <p>Multiline masked input for API keys, .env secrets, and private keys.</p>

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'inline-flex', gap: 8, cursor: 'pointer' }}>
          <input
            type='checkbox'
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Reveal secret
        </label>
      </div>

      <PasswordArea
        rows={6}
        value={value}
        masked={!show}
        onChange={(next) => setValue(next)}
        placeholder='Paste multiline secret...'
        style={{
          width: '100%',
          padding: 12,
          fontFamily: 'monospace',
          fontSize: 14,
        }}
      />

      <pre
        style={{
          marginTop: 16,
          padding: 12,
          background: '#f4f4f5',
          borderRadius: 6,
          overflowX: 'auto',
        }}>
        {`Lines: ${value.split('\n').length} | Length: ${value.length}`}
      </pre>
    </main>
  );
}
