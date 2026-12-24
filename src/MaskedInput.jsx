import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from './locale.js';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { cx, useControlled } from './utils.js';

const NIK_PATTERN = '9999 9999 9999 9999';
const NPWP_15_PATTERN = '99.999.999.9-999.999';
const PHONE_PATTERN = '9999-9999-99999';

const isDigit = (c) => c >= '0' && c <= '9';
const isLetter = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
const isAlnum = (c) => isDigit(c) || isLetter(c);
const SLOT_TESTS = { '9': isDigit, A: isLetter, '*': isAlnum };

/** Urai literal sebelum tiap slot agar tempel teks terformat bisa dilewati. */
function compilePattern(pattern) {
  const slots = [];
  let leadingLiteral = '';
  let pendingLiteral = '';
  let seenSlot = false;
  for (const ch of String(pattern || '')) {
    const test = SLOT_TESTS[ch];
    if (test) {
      slots.push({ test, literalBefore: seenSlot ? pendingLiteral : '' });
      pendingLiteral = '';
      seenSlot = true;
    } else if (seenSlot) {
      pendingLiteral += ch;
    } else {
      leadingLiteral += ch;
    }
  }
  return { slots, leadingLiteral };
}

function countBefore(positions, pos) {
  let count = 0;
  for (const p of positions) {
    if (p >= pos) break;
    count++;
  }
  return count;
}

function logicalToFormattedPos(logical, positions) {
  if (!positions.length) return 0;
  if (logical <= 0) return positions[0];
  return positions[Math.min(logical, positions.length) - 1] + 1;
}

function commonPrefixLen(a, b) {
  const len = Math.min(a.length, b.length);
  let i = 0;
  while (i < len && a[i] === b[i]) i++;
  return i;
}

/** Bedah perbedaan prev->next sebagai rentang tengah yang diganti. */
function diffSpan(prev, next) {
  let prefix = 0;
  const maxPrefix = Math.min(prev.length, next.length);
  while (prefix < maxPrefix && prev[prefix] === next[prefix]) prefix++;
  let suffix = 0;
  const maxSuffix = Math.min(prev.length - prefix, next.length - prefix);
  while (suffix < maxSuffix && prev[prev.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix++;
  return {
    prefix,
    removedLen: prev.length - prefix - suffix,
    inserted: next.slice(prefix, next.length - suffix),
  };
}

/** Format nilai mentah menurut pola dan catat posisi tiap karakter bermakna. */
function formatWithPattern(raw, pattern) {
  if (!raw) return { formatted: '', positions: [] };
  const source = String(pattern || '');
  let slotCount = 0;
  for (const ch of source) if (SLOT_TESTS[ch]) slotCount++;
  let formatted = '';
  let rawIdx = 0;
  let patternIdx = 0;
  const positions = [];
  for (; patternIdx < source.length && rawIdx < raw.length; patternIdx++) {
    const ch = source[patternIdx];
    if (SLOT_TESTS[ch]) {
      positions.push(formatted.length);
      formatted += raw[rawIdx++];
    } else {
      formatted += ch;
    }
  }
  if (raw.length === slotCount) formatted += source.slice(patternIdx);
  return { formatted, positions };
}

/** Awalan telepon Indonesia: 62/+62 dilipat ke nol, nomor telanjur berawalan 8 mendapat nol. */
function convertPhoneTokens(digits) {
  if (digits.length < 3) return digits;
  let tokens = digits;
  if (tokens[0].ch === '6' && tokens[1].ch === '2') {
    tokens = tokens.slice(2);
    if (tokens.length && tokens[0].ch !== '0') {
      tokens = [{ ch: '0', idx: tokens[0].idx - 0.5 }, ...tokens];
    }
  } else if (tokens[0].ch === '8') {
    tokens = [{ ch: '0', idx: tokens[0].idx - 0.5 }, ...tokens];
  }
  return tokens;
}

/** Ambil karakter valid dari teks masukan; kursor dihitung dalam satuan karakter valid. */
function parseMaskedEdit(input, domCaret, mask, inputType) {
  const str = String(input ?? '');
  const caret = domCaret == null ? str.length : Math.max(0, Math.min(domCaret, str.length));
  const isDelete = typeof inputType === 'string' && inputType.startsWith('delete');

  if (mask === 'nik' || mask === 'npwp') {
    let raw = '';
    let logicalCaret = 0;
    for (let i = 0; i < str.length && raw.length < 16; i++) {
      if (isDigit(str[i])) {
        raw += str[i];
        if (i < caret) logicalCaret++;
      }
    }
    return { raw, logicalCaret };
  }

  if (mask === 'phone') {
    let digits = [];
    for (let i = 0; i < str.length; i++) {
      if (isDigit(str[i])) digits.push({ ch: str[i], idx: i });
    }
    // Konversi awalan hanya untuk teks yang diketik/ditempel, tidak pernah sebagai
    // efek samping penghapusan (menghapus nol di depan tidak boleh memicu konversi ulang).
    if (!isDelete) digits = convertPhoneTokens(digits);
    if (digits.length > 13) digits.length = 13;
    let raw = '';
    let logicalCaret = 0;
    for (const digit of digits) {
      raw += digit.ch;
      if (digit.idx < caret) logicalCaret++;
    }
    return { raw, logicalCaret };
  }

  const { slots, leadingLiteral } = compilePattern(mask);
  let raw = '';
  let logicalCaret = 0;
  let slotIdx = 0;
  let i = leadingLiteral && str.startsWith(leadingLiteral) ? leadingLiteral.length : 0;
  while (i < str.length && slotIdx < slots.length) {
    const slot = slots[slotIdx];
    if (slot.literalBefore && str.startsWith(slot.literalBefore, i)) {
      i += slot.literalBefore.length;
      continue;
    }
    // Literal awal berulang di tengah teks saat pengguna mengetik sebelum posisinya;
    // cocokkan berdasarkan posisi agar literal berbentuk digit/huruf tidak terserap ke raw.
    if (leadingLiteral && str.startsWith(leadingLiteral, i)) {
      i += leadingLiteral.length;
      continue;
    }
    if (slot.test(str[i])) {
      raw += str[i];
      if (i < caret) logicalCaret++;
      slotIdx++;
    }
    i++;
  }
  return { raw, logicalCaret };
}

/** Normalisasi nilai mentah dari prop: karakter diuji per posisi slot, bukan sebagai teks terformat. */
function normalizeMaskRaw(value, mask) {
  const str = String(value ?? '');
  if (mask === 'nik' || mask === 'npwp' || mask === 'phone') {
    return parseMaskedEdit(str, undefined, mask).raw;
  }
  const { slots } = compilePattern(mask);
  let raw = '';
  let slotIdx = 0;
  for (const ch of str) {
    if (slotIdx >= slots.length) break;
    if (slots[slotIdx].test(ch)) {
      raw += ch;
      slotIdx++;
    }
  }
  return raw;
}

/** Uji ketat: tiap karakter kandidat harus cocok dengan slot pada posisinya. */
function fitsMaskSlots(candidate, mask) {
  const { slots } = compilePattern(mask);
  if (candidate.length > slots.length) return false;
  for (let i = 0; i < candidate.length; i++) {
    if (!slots[i].test(candidate[i])) return false;
  }
  return true;
}

function evaluateMask(raw, mask) {
  let pattern = mask;
  let complete = false;
  if (mask === 'nik') {
    pattern = NIK_PATTERN;
    complete = raw.length === 16;
  } else if (mask === 'npwp') {
    pattern = raw.length === 16 ? NIK_PATTERN : NPWP_15_PATTERN;
    complete = raw.length === 15 || raw.length === 16;
  } else if (mask === 'phone') {
    pattern = PHONE_PATTERN;
    complete = raw[0] === '0' && raw.length >= 10 && raw.length <= 13;
  } else {
    const { slots } = compilePattern(mask);
    complete = slots.length > 0 ? raw.length === slots.length : true;
  }
  const { formatted, positions } = formatWithPattern(raw, pattern);
  return { committed: raw, formatted, positions, meaningful: raw, complete };
}

function parseMaskState(input, caret, mask, inputType) {
  const { raw, logicalCaret } = parseMaskedEdit(input, caret, mask, inputType);
  return { ...evaluateMask(raw, mask), logicalCaret };
}

function numericInputMode(mask) {
  if (mask === 'nik' || mask === 'npwp') return 'numeric';
  if (mask === 'phone') return 'tel';
  const { slots } = compilePattern(mask);
  return slots.length > 0 && slots.every((s) => s.test === isDigit) ? 'numeric' : undefined;
}

/**
 * Mesin input terformat: draft menyimpan tampilan sementara (mis. desimal yang
 * belum lengkap), sedangkan controlled value tetap menjadi sumber nilai akhir.
 */
function useFormattedInput({
  committed, setCommitted, onCommit, initialCommitted, controlled,
  evaluate, parseInput, serialize, config, disabled, readOnly, forwardedRef,
  validateCandidate, onEdit,
  onKeyDown, onFocus, onSelect, onPaste, onCompositionStart, onCompositionEnd,
}) {
  const baseState = useMemo(() => evaluate(committed), [evaluate, committed]);
  const [draft, setDraft] = useState(null);
  const active = draft && draft.config === config && Object.is(draft.committed, committed) ? draft : baseState;

  const inputRef = useRef(null);
  const hiddenRef = useRef(null);
  const initialRef = useRef(initialCommitted);
  const composingRef = useRef(false);
  const lastCaretRef = useRef(0);
  const pendingCaretRef = useRef(null);
  const [composingText, setComposingText] = useState(null);

  const refCleanupRef = useRef(null);
  const setRefs = useCallback((node) => {
    inputRef.current = node;
    if (node) {
      if (typeof forwardedRef === 'function') {
        const cleanup = forwardedRef(node);
        refCleanupRef.current = typeof cleanup === 'function' ? cleanup : null;
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    } else if (refCleanupRef.current) {
      refCleanupRef.current();
      refCleanupRef.current = null;
    } else if (typeof forwardedRef === 'function') {
      forwardedRef(null);
    } else if (forwardedRef) {
      forwardedRef.current = null;
    }
  }, [forwardedRef]);

  const commit = useCallback((parsed, fallbackLogical) => {
    onEdit?.();
    pendingCaretRef.current = {
      expectedFormatted: parsed.formatted,
      acceptedLogical: parsed.logicalCaret,
      fallbackLogical,
    };
    setDraft({ ...parsed, config });
    if (!Object.is(parsed.committed, committed)) {
      setCommitted(parsed.committed);
      onCommit?.(parsed.committed, parsed);
    }
  }, [committed, config, onCommit, onEdit, setCommitted]);

  // Kembalikan teks dan kursor setelah format ulang atau penolakan controlled.
  useBrowserLayoutEffect(() => {
    const pending = pendingCaretRef.current;
    if (!pending || composingRef.current) return;
    pendingCaretRef.current = null;
    const el = inputRef.current;
    if (!el) return;
    if (el.value !== active.formatted) el.value = active.formatted;
    const logical = active.formatted === pending.expectedFormatted
      ? pending.acceptedLogical
      : Math.min(pending.fallbackLogical, active.positions.length);
    const pos = active.formatted
      ? (logical >= active.positions.length ? active.formatted.length : logicalToFormattedPos(logical, active.positions))
      : 0;
    lastCaretRef.current = pos;
    if (typeof document !== 'undefined' && document.activeElement === el) {
      el.setSelectionRange(pos, pos);
    }
  });

  // Tulis ulang nilai setelah reset form selesai; reset yang dibatalkan preventDefault
  // tidak boleh mengubah field, termasuk bila listener aplikasi berjalan setelah listener
  // ini, jadi keputusan ditunda ke microtask saat defaultPrevented sudah final.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return undefined;
    const handleReset = (event) => {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        composingRef.current = false;
        setComposingText(null);
        pendingCaretRef.current = null;
        setDraft(null);
        const target = controlled ? committed : initialRef.current;
        const state = evaluate(target);
        const hiddenValue = serialize(target);
        if (!controlled) setCommitted(initialRef.current);
        if (inputRef.current) {
          inputRef.current.defaultValue = state.formatted;
          inputRef.current.value = state.formatted;
        }
        if (hiddenRef.current) {
          hiddenRef.current.defaultValue = hiddenValue;
          hiddenRef.current.value = hiddenValue;
        }
      });
    };
    form.addEventListener('reset', handleReset);
    return () => form.removeEventListener('reset', handleReset);
  }, [committed, controlled, evaluate, serialize, setCommitted]);

  const clearDraft = useCallback(() => setDraft(null), []);

  // Pulihkan tampilan dan kursor saat edit ditolak tanpa mengubah nilai committed.
  const rejectEdit = () => {
    const el = inputRef.current;
    if (!el) return;
    el.value = active.formatted;
    const pos = Math.min(lastCaretRef.current, active.formatted.length);
    if (typeof document !== 'undefined' && document.activeElement === el) {
      el.setSelectionRange(pos, pos);
    }
  };

  const deleteMeaningful = (index, fallbackLogical = index, inputType) => {
    const candidate = active.meaningful.slice(0, index) + active.meaningful.slice(index + 1);
    // Penghapusan internal yang membuat sisa karakter tidak lagi cocok dengan pola
    // ditolak: nilai dan kursor dipertahankan (keydown sudah preventDefault).
    if (validateCandidate && !validateCandidate(candidate)) return;
    const parsed = parseInput(candidate, index, inputType);
    commit({ ...parsed, logicalCaret: index }, fallbackLogical);
  };

  const handleKeyDown = (e) => {
    const el = e.currentTarget;
    lastCaretRef.current = el.selectionStart ?? 0;
    onKeyDown?.(e);
    if (e.defaultPrevented || composingRef.current || readOnly || disabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey || el.selectionStart !== el.selectionEnd) return;

    const pos = el.selectionStart ?? 0;
    if (e.key === 'Backspace' && pos > 0 && !active.positions.includes(pos - 1)) {
      e.preventDefault();
      const logical = countBefore(active.positions, pos);
      if (logical > 0) deleteMeaningful(logical - 1, logical, 'deleteContentBackward');
    } else if (e.key === 'Delete' && pos < active.formatted.length && !active.positions.includes(pos)) {
      e.preventDefault();
      const logical = countBefore(active.positions, pos);
      if (logical < active.meaningful.length) deleteMeaningful(logical, logical, 'deleteContentForward');
    }
  };

  const applyInputValue = (rawText, domCaret, inputType) => {
    const fallbackPos = lastCaretRef.current || commonPrefixLen(active.formatted, rawText);
    const fallbackLogical = countBefore(active.positions, fallbackPos);
    const isDelete = inputType === 'deleteContentBackward'
      || inputType === 'deleteContentForward'
      || inputType === 'deleteByCut';

    if (isDelete && active.formatted) {
      // Bedah diff sebagai penghapusan rentang bersebelahan agar penghapusan dihitung
      // secara logis, bukan dengan mengurai ulang teks (yang bisa membuang ekor diam-diam).
      const prev = active.formatted;
      const diff = diffSpan(prev, rawText);
      const { prefix, removedLen } = diff;

      if (removedLen > 0 && diff.inserted === '') {
        const spanEnd = prefix + removedLen;
        const ls = countBefore(active.positions, prefix);
        const le = countBefore(active.positions, spanEnd);
        let removeStart = ls;
        let removeEnd = le;
        if (le === ls) {
          // Hanya pemisah yang terhapus: hapus karakter bermakna di seberang pemisah.
          if (inputType === 'deleteContentForward') {
            if (ls >= active.meaningful.length) { rejectEdit(); return; }
            removeEnd = ls + 1;
          } else {
            if (ls === 0) { rejectEdit(); return; }
            removeStart = ls - 1;
          }
        }
        const candidate = active.meaningful.slice(0, removeStart) + active.meaningful.slice(removeEnd);
        if (validateCandidate && !validateCandidate(candidate)) {
          rejectEdit();
          return;
        }
        const parsed = parseInput(candidate, removeStart, inputType);
        commit({ ...parsed, logicalCaret: removeStart }, fallbackLogical);
        return;
      }
    }

    // Fragmen tempelan menentukan interpretasi pemisah desimal pada CurrencyInput.
    let fragment = null;
    if ((inputType === 'insertFromPaste' || inputType === 'insertFromDrop') && active.formatted) {
      fragment = diffSpan(active.formatted, rawText).inserted || null;
    }

    commit(parseInput(rawText, domCaret, inputType, { fragment }), fallbackLogical);
  };

  const handleChange = (e) => {
    if (composingRef.current || e.nativeEvent?.isComposing) {
      setComposingText(e.target.value);
      return;
    }
    applyInputValue(e.target.value, e.target.selectionStart, e.nativeEvent?.inputType);
  };

  return {
    active,
    clearDraft,
    hiddenRef,
    setRefs,
    inputProps: {
      value: composingText ?? active.formatted,
      onChange: handleChange,
      onKeyDown: handleKeyDown,
      onFocus: (e) => {
        lastCaretRef.current = e.currentTarget.selectionStart ?? 0;
        onFocus?.(e);
      },
      onSelect: (e) => {
        if (!pendingCaretRef.current) lastCaretRef.current = e.currentTarget.selectionStart ?? 0;
        onSelect?.(e);
      },
      onPaste: (e) => {
        lastCaretRef.current = e.currentTarget.selectionStart ?? 0;
        onPaste?.(e);
      },
      onCompositionStart: (e) => {
        composingRef.current = true;
        setComposingText(e.currentTarget.value);
        onCompositionStart?.(e);
      },
      onCompositionEnd: (e) => {
        composingRef.current = false;
        setComposingText(null);
        onCompositionEnd?.(e);
        applyInputValue(e.currentTarget.value, e.currentTarget.selectionStart, 'insertCompositionText');
      },
    },
  };
}

export const MaskedInput = React.forwardRef(function MaskedInput({
  mask = '',
  value,
  defaultValue = '',
  onChange,
  name,
  disabled,
  readOnly,
  className,
  style,
  inputMode,
  autoComplete,
  form,
  onKeyDown,
  onFocus,
  onBlur,
  onSelect,
  onPaste,
  onCompositionStart,
  onCompositionEnd,
  ...rest
}, forwardedRef) {
  const controlled = value !== undefined;
  const normalize = useCallback((v) => normalizeMaskRaw(v, mask), [mask]);
  const normalizedDefault = useMemo(() => normalize(defaultValue), [defaultValue, normalize]);
  const [raw, setRaw] = useControlled(controlled ? normalize(value) : undefined, normalizedDefault);
  const evaluate = useCallback((nextRaw) => evaluateMask(nextRaw, mask), [mask]);
  const parseInput = useCallback((text, caret, inputType) => parseMaskState(text, caret, mask, inputType), [mask]);
  const commitValue = useCallback((nextRaw) => {
    if (!onChange) return;
    const meta = evaluateMask(nextRaw, mask);
    onChange(nextRaw, { formatted: meta.formatted, complete: meta.complete });
  }, [mask, onChange]);

  const isCustomMask = mask !== 'nik' && mask !== 'npwp' && mask !== 'phone';
  const validateCandidate = useMemo(
    () => (isCustomMask ? (candidate) => fitsMaskSlots(candidate, mask) : undefined),
    [isCustomMask, mask],
  );

  // Pola mask yang berubah menormalisasi ulang nilai mentah tersimpan agar
  // tampilan dan nilai yang dikirim tetap konsisten.
  useEffect(() => {
    if (controlled) return;
    const renormalized = normalize(raw);
    if (renormalized !== raw) setRaw(renormalized);
  }, [controlled, mask, normalize, raw, setRaw]);

  const formattedInput = useFormattedInput({
    committed: raw,
    setCommitted: setRaw,
    onCommit: commitValue,
    initialCommitted: normalizedDefault,
    controlled,
    evaluate,
    parseInput,
    serialize: serializeMask,
    config: mask,
    disabled,
    readOnly,
    forwardedRef,
    validateCandidate,
    onKeyDown,
    onFocus,
    onSelect,
    onPaste,
    onCompositionStart,
    onCompositionEnd,
  });

  return (
    <>
      <input
        {...rest}
        {...formattedInput.inputProps}
        ref={formattedInput.setRefs}
        className={cx('dui-input', className)}
        style={style}
        disabled={disabled}
        readOnly={readOnly}
        inputMode={inputMode ?? numericInputMode(mask)}
        autoComplete={autoComplete ?? (mask === 'phone' ? 'tel' : undefined)}
        form={form}
        onBlur={onBlur}
      />
      {name ? <input ref={formattedInput.hiddenRef} type="hidden" name={name} value={raw} disabled={disabled} form={form} /> : null}
    </>
  );
});

const serializeMask = (value) => value;

function sanitizeDecimals(decimals) {
  const n = Number(decimals);
  return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.trunc(n))) : 0;
}

/** Tulis angka sebagai desimal polos tanpa notasi eksponen. */
function toPlainDecimalString(n) {
  if (!Number.isFinite(n)) return '';
  const s = String(n);
  if (!/[eE]/.test(s)) return s;
  const [mantissaPart, expPart] = s.split(/[eE]/);
  const exp = parseInt(expPart, 10);
  const neg = mantissaPart.startsWith('-');
  const body = neg ? mantissaPart.slice(1) : mantissaPart;
  const dot = body.indexOf('.');
  const intPart = dot === -1 ? body : body.slice(0, dot);
  const fracPart = dot === -1 ? '' : body.slice(dot + 1);
  const digits = intPart + fracPart;
  const pointPos = intPart.length + exp;
  let out;
  if (pointPos <= 0) out = `0.${'0'.repeat(-pointPos)}${digits}`;
  else if (pointPos >= digits.length) out = digits + '0'.repeat(pointPos - digits.length);
  else out = `${digits.slice(0, pointPos)}.${digits.slice(pointPos)}`;
  return (neg ? '-' : '') + out;
}

const serializeCurrency = (value) => (value == null ? '' : toPlainDecimalString(value));

function incrementDigitString(digits) {
  let i = digits.length - 1;
  while (i >= 0 && digits[i] === '9') {
    digits[i] = '0';
    i--;
  }
  if (i < 0) digits.unshift('1');
  else digits[i] = String(Number(digits[i]) + 1);
  return digits;
}

/** Bulatkan magnitudo digit ke `decimals` digit, setengah menjauhi nol, tepat pada digit string. */
function roundMagnitudeDigits(intDigits, fracDigits, decimals) {
  if (fracDigits.length <= decimals) return { int: intDigits, frac: fracDigits };
  let keep = (intDigits + fracDigits.slice(0, decimals)).split('');
  if (fracDigits[decimals] >= '5') keep = incrementDigitString(keep);
  const intLen = keep.length - decimals;
  return { int: keep.slice(0, intLen).join(''), frac: keep.slice(intLen).join('') };
}

function digitsToNumber(neg, intDigits, fracDigits) {
  if (!intDigits && !fracDigits) return null;
  const n = Number(`${neg ? '-' : ''}${intDigits || '0'}${fracDigits ? `.${fracDigits}` : ''}`);
  if (!Number.isFinite(n)) return null;
  return n === 0 ? 0 : n;
}

function decomposePlainNumber(n) {
  const plain = toPlainDecimalString(n);
  const neg = plain.startsWith('-');
  const body = neg ? plain.slice(1) : plain;
  const dot = body.indexOf('.');
  return {
    neg,
    int: dot === -1 ? body : body.slice(0, dot),
    frac: dot === -1 ? '' : body.slice(dot + 1),
  };
}

/** Normalisasi nilai prop/keadaan: angka valid yang dibulatkan ke presisi decimals. */
function normalizeCurrencyNumber(value, decimals) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const { neg, int, frac } = decomposePlainNumber(n);
  const rounded = roundMagnitudeDigits(int, frac, decimals);
  return digitsToNumber(neg, rounded.int, rounded.frac);
}

function buildCurrencyFormatted(neg, intDigits, hasDecimal, fracDigits, group, decimal) {
  if (!neg && !intDigits && !hasDecimal) return { formatted: '', positions: [], meaningful: '' };
  let formatted = '';
  let meaningful = '';
  const positions = [];
  if (neg) {
    positions.push(0);
    formatted += '-';
    meaningful += '-';
  }
  for (let i = 0; i < intDigits.length; i++) {
    if (i > 0 && (intDigits.length - i) % 3 === 0) formatted += group;
    positions.push(formatted.length);
    formatted += intDigits[i];
    meaningful += intDigits[i];
  }
  if (hasDecimal) {
    positions.push(formatted.length);
    formatted += decimal;
    meaningful += decimal;
    for (const digit of fracDigits) {
      positions.push(formatted.length);
      formatted += digit;
      meaningful += digit;
    }
  }
  return { formatted, positions, meaningful };
}

function evaluateCurrency(num, decimals, decimal, formatNumber) {
  if (num == null) return { committed: null, formatted: '', positions: [], meaningful: '' };
  const formatted = formatNumber(num, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const positions = [];
  let meaningful = '';
  for (let i = 0; i < formatted.length; i++) {
    const ch = formatted[i];
    if (isDigit(ch) || ch === '-' || ch === decimal) {
      positions.push(i);
      meaningful += ch;
    }
  }
  return { committed: num, formatted, positions, meaningful };
}

function countOccurrences(str, ch) {
  let count = 0;
  for (const c of str) if (c === ch) count++;
  return count;
}

/**
 * Tentukan pemisah desimal pada teks tempelan: bila kedua pemisah ada, yang terakhir
 * adalah desimal; pemisah desimal locale tunggal selalu desimal; pemisah lain tunggal
 * adalah desimal kecuali diikuti tepat 3 digit; pemisah berulang adalah ribuan.
 */
function detectPasteDecimal(fragment, group, decimal) {
  const decCount = countOccurrences(fragment, decimal);
  const grpCount = countOccurrences(fragment, group);
  if (decCount > 0 && grpCount > 0) {
    return fragment.lastIndexOf(decimal) > fragment.lastIndexOf(group) ? decimal : group;
  }
  if (decCount === 1) return decimal;
  if (decCount > 1) return null;
  if (grpCount === 1) {
    const idx = fragment.indexOf(group);
    let digitRun = 0;
    for (let i = idx + 1; i < fragment.length && isDigit(fragment[i]); i++) digitRun++;
    return digitRun === 3 ? null : group;
  }
  return null;
}

/** Pertahankan pemisah desimal dan nol di depan yang sedang diketik dalam draft. */
function parseCurrencyEdit(input, domCaret, opts) {
  const { decimals, allowNegative, group, decimal, inputType, fragment } = opts;
  const str = String(input ?? '');
  const caret = domCaret == null ? str.length : Math.max(0, Math.min(domCaret, str.length));

  const isPaste = inputType === 'insertFromPaste' || inputType === 'insertFromDrop';
  let decimalChar = decimal;
  if (isPaste) {
    const detected = detectPasteDecimal(fragment ?? str, group, decimal);
    decimalChar = detected || decimal;
  }

  // Saat pemisah lain dipromosikan menjadi desimal, pakai kemunculan terakhirnya
  // agar pemisah ribuan lama di depannya tidak ikut terbaca sebagai desimal.
  const decimalIndex = decimalChar == null
    ? -1
    : (isPaste && decimalChar === group ? str.lastIndexOf(decimalChar) : str.indexOf(decimalChar));

  let signToken = null;
  const intTokens = [];
  let decimalToken = null;
  const fracTokens = [];

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '-' && allowNegative && !signToken && !intTokens.length && !decimalToken) {
      signToken = { idx: i };
    } else if (i === decimalIndex && !decimalToken) {
      decimalToken = { idx: i };
    } else if (isDigit(ch)) {
      if (!decimalToken) intTokens.push({ ch, idx: i });
      else fracTokens.push({ ch, idx: i });
    }
  }

  if (!intTokens.length && decimalToken) intTokens.push({ ch: '0', idx: decimalToken.idx - 0.5 });

  const tokens = [
    ...(signToken ? [signToken] : []),
    ...intTokens,
    ...(decimalToken ? [decimalToken] : []),
    ...fracTokens,
  ];
  tokens.sort((a, b) => a.idx - b.idx);
  const logicalCaret = tokens.filter((token) => token.idx < caret).length;
  const intDigits = intTokens.map((token) => token.ch).join('');
  const fracDigits = fracTokens.map((token) => token.ch).join('');
  const neg = Boolean(signToken);
  const state = buildCurrencyFormatted(neg, intDigits, Boolean(decimalToken), fracDigits, group, decimal);

  const rounded = roundMagnitudeDigits(intDigits, fracDigits, decimals);
  const num = intTokens.length || fracTokens.length ? digitsToNumber(neg, rounded.int, rounded.frac) : null;
  return { ...state, committed: num, logicalCaret };
}

/** Jepit nilai ke min/max; pembulatan batas masuk (min ke atas, max ke bawah). */
function clampInward(num, min, max, decimals) {
  const step = 10 ** -decimals;
  let result = num;
  // Batas dibulatkan lewat digit string: 1.1 * 100 di floating point sudah melewati 110.
  if (min != null && Number.isFinite(min) && result < min) {
    result = normalizeCurrencyNumber(min, decimals);
    if (result < min) result = normalizeCurrencyNumber(result + step, decimals);
  }
  if (max != null && Number.isFinite(max) && result > max) {
    result = normalizeCurrencyNumber(max, decimals);
    if (result > max) result = normalizeCurrencyNumber(result - step, decimals);
  }
  return result === 0 ? 0 : result;
}

export const CurrencyInput = React.forwardRef(function CurrencyInput({
  value,
  defaultValue = null,
  onChange,
  currency = 'IDR',
  decimals = 0,
  min,
  max,
  allowNegative = false,
  name,
  disabled,
  readOnly,
  className,
  style,
  inputMode,
  form,
  'aria-describedby': ariaDescribedBy,
  onKeyDown,
  onFocus,
  onBlur,
  onSelect,
  onPaste,
  onCompositionStart,
  onCompositionEnd,
  ...rest
}, forwardedRef) {
  const { intlLocale, formatNumber } = useLocale();
  const { group, decimal } = useMemo(() => {
    // Pemisah dibaca dari formatter locale yang sama agar tidak menggandakan logika locale.js.
    const probe = formatNumber(12345.6, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const seps = probe.replace(/[\d-]/g, '');
    return { group: seps[0] || ',', decimal: seps[seps.length - 1] || '.' };
  }, [formatNumber]);
  const decCount = sanitizeDecimals(decimals);
  const controlled = value !== undefined;
  const normalizedDefault = useMemo(() => normalizeCurrencyNumber(defaultValue, decCount), [defaultValue, decCount]);
  const [num, setNum] = useControlled(
    controlled ? normalizeCurrencyNumber(value, decCount) : undefined,
    normalizedDefault,
  );
  const evaluate = useCallback(
    (nextNum) => evaluateCurrency(nextNum, decCount, decimal, formatNumber),
    [decCount, decimal, formatNumber],
  );
  const parseInput = useCallback(
    (text, caret, inputType, context) => parseCurrencyEdit(text, caret, {
      decimals: decCount, allowNegative, group, decimal, inputType, fragment: context?.fragment,
    }),
    [allowNegative, decCount, decimal, group],
  );
  const commitValue = useCallback((nextNum) => onChange?.(nextNum), [onChange]);
  const dirtyRef = useRef(false);
  const markDirty = useCallback(() => { dirtyRef.current = true; }, []);

  // Perubahan decimals/locale menormalisasi ulang nilai tak terkontrol agar tampilan
  // dan nilai hidden tetap konsisten tanpa memanggil onChange.
  useEffect(() => {
    if (controlled || num == null) return;
    const renormalized = normalizeCurrencyNumber(num, decCount);
    if (!Object.is(renormalized, num)) setNum(renormalized);
  }, [controlled, num, decCount, intlLocale, setNum]);

  // Penyelesaian nilai (blur/Enter): hanya bila pengguna benar-benar mengedit,
  // tidak pernah untuk readOnly/disabled atau sekadar fokus lalu blur.
  const finalize = useCallback(() => {
    if (disabled || readOnly || !dirtyRef.current) return;
    dirtyRef.current = false;
    if (num == null) return;
    const finalNum = clampInward(num, min, max, decCount);
    if (!Object.is(finalNum, num)) {
      setNum(finalNum);
      onChange?.(finalNum);
    }
  }, [disabled, readOnly, num, min, max, decCount, setNum, onChange]);

  const handleKeyDown = useCallback((e) => {
    // Enter menyelesaikan nilai sebelum submit form membaca FormData.
    if (e.key === 'Enter') finalize();
    onKeyDown?.(e);
  }, [finalize, onKeyDown]);

  const formattedInput = useFormattedInput({
    committed: num,
    setCommitted: setNum,
    onCommit: commitValue,
    initialCommitted: normalizedDefault,
    controlled,
    evaluate,
    parseInput,
    serialize: serializeCurrency,
    config: `${intlLocale}:${decCount}:${allowNegative}`,
    disabled,
    readOnly,
    forwardedRef,
    onEdit: markDirty,
    onKeyDown: handleKeyDown,
    onFocus,
    onSelect,
    onPaste,
    onCompositionStart,
    onCompositionEnd,
  });

  const handleBlur = (e) => {
    formattedInput.clearDraft();
    finalize();
    onBlur?.(e);
  };

  const prefix = currency ? String(currency) : '';
  const prefixId = React.useId();
  const mergedDescription = [ariaDescribedBy, prefix ? `${prefixId}-cur` : null].filter(Boolean).join(' ') || undefined;
  const paddingStyle = prefix
    ? { paddingLeft: `calc(${prefix.length}ch + 14px)`, fontVariantNumeric: 'tabular-nums' }
    : { fontVariantNumeric: 'tabular-nums' };
  const input = (
    <input
      {...rest}
      {...formattedInput.inputProps}
      ref={formattedInput.setRefs}
      className={cx('dui-input', !prefix && className)}
      style={prefix ? paddingStyle : { ...style, ...paddingStyle }}
      disabled={disabled}
      readOnly={readOnly}
      inputMode={inputMode ?? (allowNegative ? 'text' : decCount > 0 ? 'decimal' : 'numeric')}
      form={form}
      aria-describedby={mergedDescription}
      onBlur={handleBlur}
    />
  );
  const hidden = name ? (
    <input
      ref={formattedInput.hiddenRef}
      type="hidden"
      name={name}
      value={num == null ? '' : serializeCurrency(num)}
      disabled={disabled}
      form={form}
    />
  ) : null;

  if (!prefix) return <>{input}{hidden}</>;
  return (
    <div className={cx('dui-inputwrap', className)} style={style}>
      <span id={`${prefixId}-cur`} className="dui-inputwrap-icon" style={{ fontSize: 11, fontWeight: 600 }}>{prefix}</span>
      {input}
      {hidden}
    </div>
  );
});
