/**
 * FixTrack Centralized Design-Token System
 *
 * Organized into 13 standardized categories reflecting the charcoal-and-lime
 * visual identity across both dark and light themes. Tailwind classes and CSS
 * variables in `css/globals.css` and `tailwind.config.js` map directly to these
 * semantic tokens.
 */

export const designTokens = {
  // 1. Primary colors (Neon Lime identity)
  primary: {
    50: '#FAFFDB',
    100: '#F2FFB3',
    200: '#EAFFA0',
    300: '#E2FF63',
    400: '#DCFF42',
    500: '#D6FF24', // Brand lime
    600: '#9BBF00',
    700: '#4C5E00', // Accessible lime-olive text on light surfaces
    800: '#394700',
    900: '#273100',
  },

  // 2. Secondary colors (Soft Lime accent)
  secondary: {
    50: '#F7FCE6',
    100: '#EFFFBD',
    200: '#E4F99E',
    300: '#DDF58A',
    400: '#CAE65A',
    500: '#B8D92B', // Soft lime
    600: '#93AD22',
    700: '#657816',
    800: '#4A590F',
    900: '#333D0A',
  },

  // 3. Neutral colors (Charcoal & crisp off-white scale)
  neutral: {
    50: '#F7F7F5',
    100: '#EFEFED',
    200: '#E4E4E0',
    300: '#C8C8C4',
    400: '#929297',
    500: '#68686F',
    600: '#4A4A50',
    700: '#303034',
    800: '#222226',
    900: '#19191C',
    950: '#111113',
  },

  // 4. Semantic colors (Restrained status feedback)
  semantic: {
    dark: {
      success: '#2EBD6B',
      warning: '#F0A92E',
      danger: '#EF5B5B',
      info: '#3BB0EB',
    },
    light: {
      success: '#1E8E4E',
      warning: '#C97B0C',
      danger: '#D43333',
      info: '#0B7DC2',
    },
  },

  // 5. Background colors (CSS variable bindings)
  background: {
    page: 'hsl(var(--background))',
    inset: 'hsl(var(--surface-inset))',
    muted: 'hsl(var(--muted))',
  },

  // 6. Surface colors (Layered elevation hierarchy)
  surface: {
    base: 'hsl(var(--surface))',
    elevated: 'hsl(var(--surface-elevated))',
    card: 'hsl(var(--card))',
    popover: 'hsl(var(--popover))',
  },

  // 7. Text colors
  text: {
    primary: 'hsl(var(--foreground))',
    secondary: 'hsl(var(--muted-foreground))',
    muted: 'hsl(var(--subtle-foreground))',
    brandInk: 'hsl(var(--brand-ink))',
    primaryAccent: 'hsl(var(--primary-accent))',
  },

  // 8. Border colors
  border: {
    default: 'hsl(var(--border))',
    subtle: 'hsl(var(--border-subtle))',
    strong: 'hsl(var(--border-strong))',
    input: 'hsl(var(--input))',
    ring: 'var(--primary-main)',
  },

  // 9. Typography hierarchy
  typography: {
    fontFamily: {
      sans: 'var(--font-space-default), system-ui, -apple-system, sans-serif',
      display: 'var(--font-space-display), system-ui, -apple-system, sans-serif',
      mono: 'var(--font-mono), ui-monospace, SFMono-Regular, monospace',
    },
    scale: {
      pageTitle: { size: '1.5rem', lineHeight: '2rem', weight: '600', tracking: '-0.025em' },
      sectionTitle: { size: '1rem', lineHeight: '1.5rem', weight: '600', tracking: '-0.015em' },
      cardTitle: { size: '0.9375rem', lineHeight: '1.375rem', weight: '600', tracking: '-0.01em' },
      body: { size: '0.875rem', lineHeight: '1.375rem', weight: '400', tracking: '0em' },
      secondary: { size: '0.75rem', lineHeight: '1.125rem', weight: '400', tracking: '0em' },
      label: { size: '0.75rem', lineHeight: '1rem', weight: '500', tracking: '0.01em' },
      meta: { size: '0.6875rem', lineHeight: '1rem', weight: '500', tracking: '0.06em' },
    },
  },

  // 10. Spacing rhythm
  spacing: {
    pageX: 'clamp(1rem, 2.5vw, 2rem)',
    pageY: '1.5rem',
    sectionGap: '1.5rem',
    cardPadding: '1.25rem',
    controlGap: '0.75rem',
    sidebarWidth: '15.5rem',
    headerHeight: '4rem',
  },

  // 11. Border radii
  radii: {
    sm: '0.375rem', // 6px — badges, small controls
    md: '0.5rem', // 8px — buttons, inputs, nav links
    lg: '0.75rem', // 12px — cards, panels
    xl: '1rem', // 16px — modals, feature containers
    pill: '9999px', // pill badges & avatars
  },

  // 12. Shadows (Restrained depth)
  shadows: {
    card: 'var(--shadow-card)',
    elevated: 'var(--shadow-elevated)',
    dropdown: 'var(--shadow-dropdown)',
    limeGlow: '0 0 0 1px rgba(214, 255, 36, 0.25), 0 8px 24px -8px rgba(214, 255, 36, 0.18)',
  },

  // 13. Component-specific tokens
  components: {
    sidebar: {
      width: '248px',
      itemHeight: '36px',
      activeBg: 'rgba(214, 255, 36, 0.10)',
    },
    topbar: {
      height: '64px',
    },
    button: {
      heightSm: '32px',
      heightMd: '36px',
      heightLg: '44px',
    },
    input: {
      height: '38px',
    },
    table: {
      headerBg: 'hsl(var(--surface-inset) / 0.6)',
      rowHover: 'hsl(var(--muted) / 0.55)',
    },
  },
} as const;

export type DesignTokens = typeof designTokens;
