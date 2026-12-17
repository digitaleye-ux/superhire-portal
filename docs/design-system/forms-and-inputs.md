# Forms & Inputs

All form controls live in [`@/components/shared`](../../src/components/shared/index.ts). Never render raw `<input>`, `<textarea>`, or `<select>` elements in product screens.

```text
Which form control?
 ├── Searchable keyword filter with clear (×) ────► <SearchInput>
 ├── Single-line text, number, tel, email, URL ───► <Input>
 ├── Multi-line notes or remarks ─────────────────► <Textarea>
 ├── File dropzone (PDF/DOCX resume) ─────────────► <FileUpload>
 ├── Immediate on/off preference toggle ──────────► <Switch>
 ├── Multi-select
 │    ├── Compact toolbar filter ────────────────► <Dropdown multiple>
 │    └── Visible form checklist (2–6 options) ──► <Checkbox>
 └── Single-select
      ├── 2–4 short modes/slices ────────────────► <SegmentedControl>
      ├── 2–5 options visible simultaneously ────► <Radio>
      └── 4+ options or form select ─────────────► <Dropdown variant="form" multiple={false}>
```

---

## Input & Textarea (`@/components/shared/Input`, `Textarea`)

- **`Input`** sizes: `sm` (`32px`), `md` (`36px`), `lg` (`40px`, default). Supports `label`, `optional`, `labelAction`, `hint`, `error`, `prefix` (joined addon e.g. `"+91"`), `suffix` (e.g. `"LPA"`), `leadingIcon`, `trailingIcon`, and `mono` (monospace for PAN/IFSC/account numbers).
- **`Textarea`** supports `label`, `optional`, `hint`, `error`, `maxLength`, and `showCount` (tabular character counter).

```tsx
// Correct
<Input id="set-ifsc" size="md" mono label="IFSC code" value={ifsc} onChange={onIfscChange} />

// Incorrect — raw <input> with manual label and off-scale size
<input className={s.input} value={ifsc} />
```

---

## SearchInput (`@/components/shared/SearchInput`)

Wraps `Input` (`size="sm"` default) with leading `SearchIcon` and clear (`XIcon`) button. Pass `ariaLabel` and `onClear`.

---

## Dropdown (`@/components/shared/Dropdown`)

Variants: `filter` (default, toolbar chips), `form` (input-styled single/multi select), `plain` (borderless table header sort). Sizes: `sm` (`32px`, default), `md` (`36px`), `lg` (`40px`). Use `multiple={false}` with `singleShowsValue` for form selects.

```tsx
// Correct — form select replacing native <select>
<Dropdown variant="form" size="md" fullWidth label="Partner type" options={OPTIONS} selected={[val]} multiple={false} singleShowsValue onChange={(v) => setVal(v[0])} />

// Incorrect — native <select> element
<select value={val}><option>Independent</option></select>
```

---

## Checkbox, Radio, Switch & FileUpload

- **`Checkbox`** (`16px` square) — form checklists and multi-select lists. Pass `label`.
- **`Radio`** (`16px` circle) — visible mutually exclusive options sharing `name`. Pass `label`.
- **`Switch`** (`role="switch"`, `sm` | `md` default) — immediate boolean settings toggles (`checked`, `onCheckedChange`, `label`, `description`).
- **`FileUpload`** — drag-and-drop file input (`value: File | null`, `onChange`, `accept`, `busy`, `error`, `compact`).

---

## Form Label & Value Typography

- **Field labels** (above inputs, selects, or radio/checkbox groups): `14px` / `20px`, `medium` (`500`), `--input-label-fg`.
- **Control values & option labels** (`Input` text, `Dropdown variant="form"` selected value, `Radio` and `Checkbox` labels): `14px` / `20px`, `regular` (`400`), primary (`--color-fg-primary`). Placeholders use `regular` (`400`) in muted placeholder color.
