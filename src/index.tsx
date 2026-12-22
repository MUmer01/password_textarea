import React, {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

export interface PasswordAreaProps
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'defaultValue' | 'onChange'
  > {
  /** Controlled raw (unmasked) value. */
  value?: string;
  /** Initial raw (unmasked) value when used as an uncontrolled component. */
  defaultValue?: string;
  /** Called with the updated raw (unmasked) string and the change event. */
  onChange?: (
    value: string,
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => void;
  /** Whether characters (other than newlines) are masked. Defaults to `true`. */
  masked?: boolean;
  /** Single character used to mask input when `masked` is `true`. Defaults to `'*'`. */
  maskChar?: string;
}

function normalizeNewlines(input: string): string {
  return input.replace(/\r\n?/g, '\n');
}

function maskText(raw: string, maskChar: string): string {
  const safeMask = maskChar.slice(0, 1) || '*';
  let result = '';
  for (let i = 0; i < raw.length; i += 1) {
    result += raw[i] === '\n' ? '\n' : safeMask;
  }
  return result;
}

function applyMaskedEdit(
  prevDisplayed: string,
  nextDisplayed: string,
  prevReal: string,
  caret: number,
  prevSelection: { start: number; end: number },
): { nextReal: string; nextCaret: number } {
  const prevLen = prevDisplayed.length;
  const nextLen = nextDisplayed.length;
  const clampedCaret = Math.max(0, Math.min(caret, nextLen));
  const suffixLen = nextLen - clampedCaret;
  const oldEnd = Math.max(0, Math.min(prevLen, prevLen - suffixLen));

  let commonPrefix = 0;
  const maxPrefix = Math.min(oldEnd, clampedCaret);
  while (
    commonPrefix < maxPrefix &&
    prevDisplayed[commonPrefix] === nextDisplayed[commonPrefix]
  ) {
    commonPrefix += 1;
  }

  let start = commonPrefix;
  if (
    prevSelection.start <= oldEnd &&
    prevSelection.end <= prevLen &&
    prevSelection.start < start
  ) {
    start = prevSelection.start;
  }

  const inserted = nextDisplayed.slice(start, clampedCaret);
  const nextReal =
    prevReal.slice(0, start) + inserted + prevReal.slice(oldEnd);

  return {
    nextReal,
    nextCaret: start + inserted.length,
  };
}

export const PasswordArea = forwardRef<HTMLTextAreaElement, PasswordAreaProps>(
  function PasswordArea(
    {
      value,
      defaultValue = '',
      onChange,
      masked = true,
      maskChar = '*',
      onSelect,
      onClick,
      onKeyUp,
      onFocus,
      autoComplete = 'off',
      spellCheck = false,
      ...rest
    },
    forwardedRef,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(() =>
      normalizeNewlines(defaultValue),
    );

    const rawValue = normalizeNewlines(
      isControlled ? (value ?? '') : internalValue,
    );
    const displayedValue = masked ? maskText(rawValue, maskChar) : rawValue;

    const innerRef = useRef<HTMLTextAreaElement | null>(null);
    const selectionRef = useRef<{ start: number; end: number }>({
      start: displayedValue.length,
      end: displayedValue.length,
    });
    const pendingCaretRef = useRef<number | null>(null);

    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const syncSelection = useCallback((el: HTMLTextAreaElement | null) => {
      if (!el) return;
      selectionRef.current = {
        start: el.selectionStart ?? 0,
        end: el.selectionEnd ?? 0,
      };
    }, []);

    useLayoutEffect(() => {
      if (pendingCaretRef.current === null) return;
      const el = innerRef.current;
      const pos = pendingCaretRef.current;
      pendingCaretRef.current = null;
      if (el && document.activeElement === el) {
        el.setSelectionRange(pos, pos);
      }
      selectionRef.current = { start: pos, end: pos };
    }, [displayedValue]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextDisplayed = normalizeNewlines(e.target.value);
      const caret = e.target.selectionStart ?? nextDisplayed.length;

      let nextReal: string;
      let nextCaret: number;

      if (!masked) {
        nextReal = nextDisplayed;
        nextCaret = caret;
      } else {
        const result = applyMaskedEdit(
          displayedValue,
          nextDisplayed,
          rawValue,
          caret,
          selectionRef.current,
        );
        nextReal = result.nextReal;
        nextCaret = result.nextCaret;
      }

      pendingCaretRef.current = nextCaret;
      selectionRef.current = { start: nextCaret, end: nextCaret };

      if (!isControlled) {
        setInternalValue(nextReal);
      }

      onChange?.(nextReal, e);
    };

    return (
      <textarea
        {...rest}
        ref={setRefs}
        value={displayedValue}
        autoComplete={autoComplete}
        spellCheck={spellCheck}
        onChange={handleChange}
        onSelect={(e) => {
          syncSelection(e.currentTarget);
          onSelect?.(e);
        }}
        onClick={(e) => {
          syncSelection(e.currentTarget);
          onClick?.(e);
        }}
        onKeyUp={(e) => {
          syncSelection(e.currentTarget);
          onKeyUp?.(e);
        }}
        onFocus={(e) => {
          syncSelection(e.currentTarget);
          onFocus?.(e);
        }}
      />
    );
  },
);

export default PasswordArea;
