# password_textarea

A lightweight, zero-dependency React component for creating **multiline masked password / secret textareas** (ideal for API keys, `.env` blocks, private keys, and recovery phrases).

[![npm version](https://img.shields.io/npm/v/password_textarea.svg)](https://www.npmjs.com/package/password_textarea) [![npm downloads](https://img.shields.io/npm/dw/password_textarea.svg)](https://www.npmjs.com/package/password_textarea) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://github.com/MUmer01/password_textarea/blob/master/LICENSE)

## Features

- **Multiline masking:** Masks every character while preserving line breaks (`\n`).
- **TypeScript native:** Ships full `.d.ts` definitions and `forwardRef<HTMLTextAreaElement>` support.
- **Controlled & uncontrolled:** Works with `value` + `onChange` or `defaultValue`.
- **Reveal toggle ready:** Toggle visibility anytime with the `masked` prop (`masked={false}`).
- **Custom mask character:** Customize via `maskChar` (defaults to `*`).
- **Modern React & zero dependencies:** Compatible with React `16.8`, `17`, `18`, and `19`.
- **Multi-instance safe:** Render multiple `<PasswordArea />` inputs on the same page without ID or state collisions.

## Install

```bash
npm install password_textarea
```

## Usage

### Controlled with Reveal Toggle

```tsx
import { useState } from 'react';
import PasswordArea from 'password_textarea';

export function SecretInput() {
  const [secret, setSecret] = useState('LINE_ONE_SECRET\nLINE_TWO_SECRET');
  const [show, setShow] = useState(false);

  return (
    <div>
      <button type='button' onClick={() => setShow((prev) => !prev)}>
        {show ? 'Hide' : 'Reveal'}
      </button>

      <PasswordArea
        rows={6}
        value={secret}
        masked={!show}
        maskChar='•'
        onChange={(nextValue) => setSecret(nextValue)}
        placeholder='Paste multiline credentials...'
      />
    </div>
  );
}
```

### Uncontrolled

```tsx
import { useRef } from 'react';
import PasswordArea from 'password_textarea';

export function UncontrolledSecret() {
  const ref = useRef<HTMLTextAreaElement>(null);

  return (
    <PasswordArea
      ref={ref}
      rows={4}
      defaultValue={'first-line\nsecond-line'}
      onChange={(nextValue) => console.log('Updated secret:', nextValue)}
    />
  );
}
```

## Props

`PasswordArea` accepts all standard `<textarea>` HTML attributes (plus `ref`), except `value`, `defaultValue`, and `onChange` are typed for raw unmasked strings:

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `undefined` | Controlled raw (unmasked) text value. |
| `defaultValue` | `string` | `''` | Initial raw (unmasked) value for uncontrolled usage. |
| `onChange` | `(value: string, event: ChangeEvent<HTMLTextAreaElement>) => void` | `undefined` | Fires with the updated raw (unmasked) value and change event. |
| `masked` | `boolean` | `true` | Masks non-newline characters when `true`; reveals raw text when `false`. |
| `maskChar` | `string` | `'*'` | Single character used to mask characters when `masked` is `true`. |

## Migrating from `v1.x`

- `id` is no longer required for cursor handling — you can render multiple instances without passing unique IDs.
- `onChange` continues to receive `(value: string)` as its first argument (and now passes the React change event as an optional second argument).
- React `15` and `< 16.8` are no longer supported (`react >= 16.8` required).

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## License

MIT © [Muhammad Umer](https://github.com/MUmer01)
