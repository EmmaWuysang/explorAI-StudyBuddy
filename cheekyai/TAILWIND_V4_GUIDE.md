# Tailwind CSS v4 - No Config File Needed!

## Important: This Project Uses Tailwind CSS v4

**Tailwind CSS v4** uses a **CSS-first configuration** approach. There is **NO `tailwind.config.js`** file in this project because all configuration is done directly in `app/globals.css` using the `@theme` directive.

---

## How Theme Colors Work

### 1. CSS Variables (Dynamic, Updated by JavaScript)

Located in `app/globals.css`:

```css
:root {
  --color-background-main: #f9f0dc;
  --color-container-bg: rgba(255, 255, 255, 0.8);
  --color-text-main: #c74f46;
  /* ... etc */
}
```

These are **updated by ThemeProvider** (`contexts/ThemeContext.tsx`) when user selects a mood.

### 2. Tailwind Utility Classes

Also in `app/globals.css`:

```css
@layer utilities {
  .bg-bg-main {
    background-color: var(--color-background-main);
  }
  
  .bg-bg-container {
    background-color: var(--color-container-bg);
  }
  /* ... etc */
}
```

These **map CSS variables to Tailwind classes** so you can use them like:

```tsx
<div className="bg-bg-main text-text-main border-accent-primary">
```

---

## Available Utility Classes

### Backgrounds:
- `bg-bg-main` - Page background
- `bg-bg-container` - Card/container backgrounds
- `bg-input-bg` - Input field backgrounds
- `bg-accent-primary` - Primary accent (buttons, highlights)
- `bg-accent-secondary` - Secondary accent
- `bg-bubble-user` - User chat bubbles
- `bg-bubble-ai` - AI chat bubbles

### Text Colors:
- `text-text-main` - Primary text
- `text-text-muted` - Muted/secondary text

### Borders:
- `border-accent-primary`
- `border-accent-secondary`
- `border-text-main`

### All support modifiers:
- `hover:bg-accent-primary`
- `focus:text-text-main`
- `transition-colors duration-300`

---

## How Theme Switching Works

1. **User selects mood** on `/moods` page
2. **ThemeProvider updates CSS variables** via JavaScript:
   ```typescript
   document.documentElement.style.setProperty('--color-background-main', '#f0f8ff');
   ```
3. **All components using utility classes update instantly** because they reference the CSS variables
4. **Theme saved to localStorage** for persistence

---

## Component Usage Pattern

### ✅ CORRECT:
```tsx
<div className="bg-bg-main text-text-main transition-colors duration-300">
  <button className="bg-accent-primary hover:bg-accent-secondary">
    Click Me
  </button>
</div>
```

### ❌ INCORRECT:
```tsx
<div className="bg-[#f9f0dc] text-[#c74f46]">  {/* Hardcoded colors won't change! */}
  <button className="bg-yellow-400">  {/* Default Tailwind colors won't change! */}
    Click Me
  </button>
</div>
```

---

## Why No tailwind.config.js?

**Tailwind CSS v4** introduced a new approach:
- ✅ All config in CSS using `@theme`
- ✅ CSS variables for dynamic theming
- ✅ No JavaScript config needed
- ✅ Faster builds
- ✅ More flexible

**If you see requests for `tailwind.config.js`, refer to this guide!**

---

## Complete Theme Variables

| Variable | Purpose |
|----------|---------|
| `--color-background-main` | Page background |
| `--color-container-bg` | Cards/containers |
| `--color-text-main` | Primary text |
| `--color-text-muted` | Secondary text |
| `--color-accent-primary` | Buttons, highlights |
| `--color-accent-secondary` | Secondary highlights |
| `--color-bubble-user` | User messages |
| `--color-bubble-ai` | AI messages |
| `--color-input-background` | Input fields |

All defined in:
- `:root` block (default theme)
- Updated by `ThemeProvider` (JavaScript)
- Mapped to utilities in `@layer utilities`

---

## Troubleshooting

**Theme not changing?**
1. Check component uses utility classes (not hardcoded colors)
2. Verify `transition-colors duration-300` is added
3. Check browser DevTools → Elements → `<html>` → Styles
4. Should see CSS variables being updated

**Class not working?**
1. Check it's defined in `@layer utilities`
2. Verify it references correct CSS variable
3. Try clearing browser cache
4. Restart dev server

---

## Further Reading

- [Tailwind CSS v4 Beta Docs](https://tailwindcss.com/docs/v4-beta)
- [CSS-first configuration](https://tailwindcss.com/docs/v4-beta#css-first-configuration)

