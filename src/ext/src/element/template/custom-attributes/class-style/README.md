# `class.name` / `style.prop`

Toggle one class, or set one inline style property, straight from a template binding. Importing `@std-ui/ext` registers both.

```ts
t`<div class.active=${isActive} style.--accent=${color}></div>`;
t`<div class.active=${this.isActive} style.color=${this.color}></div>`; // signals
```

| Binding | Effect |
| --- | --- |
| `class.name=${on}` | `classList.toggle(name, Boolean(on))` |
| `style.prop=${value}` | `setProperty` (kebab-case; `--custom` works). `null`, `undefined` or `false` removes it. A trailing `!important` becomes the priority. |

## Rules

- Exactly one modifier names the entry; `:arg` and valued modifiers throw.
- `class.name`: one interpolation, no static text; `class.active="x${a}"` throws, since the value is only a truthiness toggle.
- `style.prop` also takes static text and several interpolations, `style.margin="${a}px ${b}px"`. They are joined into one
  value, and `null` or `undefined` inside the text counts as `''`. Removal by `null` applies only to a bare `style.prop=${v}`.
- Only matches when a modifier is present, so plain `class="..."` and `style="..."` are untouched.
- Re-applies only when the value changes (`Object.is`).
- A signal value, or any signal among several interpolations, is followed: a change patches only that entry and the host template does not re-render. This comes from `followSignals: true` on the extension.

## Files

- [`class-style.custom-attribute.ts`](./class-style.custom-attribute.ts): `classAttributeExtension`, `styleAttributeExtension`.
- [`class-style.custom-attribute.test.ts`](./class-style.custom-attribute.test.ts): tests.
