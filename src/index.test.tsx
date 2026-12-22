import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PasswordArea from './index';

afterEach(() => {
  cleanup();
});

function ControlledWrapper({
  initial = '',
  masked = true,
  maskChar = '*',
}: {
  initial?: string;
  masked?: boolean;
  maskChar?: string;
}) {
  const [val, setVal] = useState(initial);
  return (
    <div>
      <PasswordArea
        aria-label='secret'
        value={val}
        onChange={(next) => setVal(next)}
        masked={masked}
        maskChar={maskChar}
      />
      <output data-testid='raw'>{val}</output>
    </div>
  );
}

describe('PasswordArea', () => {
  it('masks characters while preserving newlines and emitting raw value', async () => {
    const user = userEvent.setup();
    render(<ControlledWrapper initial={'abc\ndef'} />);

    const textarea = screen.getByLabelText('secret') as HTMLTextAreaElement;
    expect(textarea.value).toBe('***\n***');

    await user.type(textarea, '\nghi');
    expect(screen.getByTestId('raw').textContent).toBe('abc\ndef\nghi');
    expect(textarea.value).toBe('***\n***\n***');
  });

  it('preserves literal × characters instead of converting them to newlines', async () => {
    const user = userEvent.setup();
    render(<ControlledWrapper />);

    const textarea = screen.getByLabelText('secret') as HTMLTextAreaElement;
    await user.type(textarea, 'a×b');

    expect(screen.getByTestId('raw').textContent).toBe('a×b');
    expect(textarea.value).toBe('***');
  });

  it('handles typing the maskChar (*) itself and replacing selections', async () => {
    const user = userEvent.setup();
    render(<ControlledWrapper initial='hello' />);

    const textarea = screen.getByLabelText('secret') as HTMLTextAreaElement;
    textarea.focus();
    textarea.setSelectionRange(1, 3);
    fireEvent.select(textarea);

    await user.keyboard('*');
    expect(screen.getByTestId('raw').textContent).toBe('h*lo');
    expect(textarea.value).toBe('****');
  });

  it('supports backspace and delete at any caret position', async () => {
    const user = userEvent.setup();
    render(<ControlledWrapper initial='abcd' />);

    const textarea = screen.getByLabelText('secret') as HTMLTextAreaElement;
    textarea.focus();
    textarea.setSelectionRange(2, 2);
    fireEvent.select(textarea);

    await user.keyboard('{Backspace}');
    expect(screen.getByTestId('raw').textContent).toBe('acd');
    expect(textarea.value).toBe('***');

    await user.keyboard('{Delete}');
    expect(screen.getByTestId('raw').textContent).toBe('ad');
    expect(textarea.value).toBe('**');
  });

  it('supports toggling masked={false} and custom maskChar', () => {
    const { rerender } = render(
      <ControlledWrapper initial={'key1\nkey2'} masked maskChar='•' />,
    );
    const textarea = screen.getByLabelText('secret') as HTMLTextAreaElement;
    expect(textarea.value).toBe('••••\n••••');

    rerender(
      <ControlledWrapper initial={'key1\nkey2'} masked={false} maskChar='•' />,
    );
    expect(textarea.value).toBe('key1\nkey2');
  });

  it('supports uncontrolled usage with defaultValue and ref forwarding', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = React.createRef<HTMLTextAreaElement>();

    render(
      <PasswordArea
        ref={ref}
        aria-label='uncontrolled'
        defaultValue='init'
        onChange={onChange}
      />,
    );

    const textarea = screen.getByLabelText(
      'uncontrolled',
    ) as HTMLTextAreaElement;
    expect(ref.current).toBe(textarea);
    expect(textarea.value).toBe('****');

    await user.type(textarea, '!');
    expect(onChange).toHaveBeenLastCalledWith('init!', expect.any(Object));
    expect(textarea.value).toBe('*****');
  });

  it('keeps multiple PasswordArea instances independent', async () => {
    const user = userEvent.setup();
    const onChangeA = vi.fn();
    const onChangeB = vi.fn();

    render(
      <div>
        <PasswordArea aria-label='first' onChange={onChangeA} />
        <PasswordArea aria-label='second' onChange={onChangeB} />
      </div>,
    );

    const first = screen.getByLabelText('first') as HTMLTextAreaElement;
    const second = screen.getByLabelText('second') as HTMLTextAreaElement;

    await user.type(first, 'one');
    await user.type(second, 'two');

    expect(onChangeA).toHaveBeenLastCalledWith('one', expect.any(Object));
    expect(onChangeB).toHaveBeenLastCalledWith('two', expect.any(Object));
    expect(first.value).toBe('***');
    expect(second.value).toBe('***');
  });
});
