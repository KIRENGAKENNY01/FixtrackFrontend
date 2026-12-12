/*
 * FixTrack brand & neutral palette.
 * Source of truth for Tailwind color scales (`bg-primary-500`, `bg-secondary-500`,
 * `border-primary-500`, etc.) derived from the dark-charcoal & neon-lime design
 * language. Semantic theme tokens live in `css/globals.css` and `data/config/tokens.ts`.
 */
const colors = {
  primary: {
    50: '#FAFFDB',
    100: '#F2FFB3',
    200: '#EAFFA0',
    300: '#E2FF63',
    400: '#DCFF42',
    500: '#D6FF24',
    600: '#9BBF00',
    700: '#4C5E00',
    800: '#394700',
    900: '#273100',
    lighter: '#EAFFA0',
    light: '#E2FF63',
    main: '#D6FF24',
    dark: '#4C5E00',
    darker: '#273100',
  },
  secondary: {
    50: '#F7FCE6',
    100: '#EFFFBD',
    200: '#E4F99E',
    300: '#DDF58A',
    400: '#CAE65A',
    500: '#B8D92B',
    600: '#93AD22',
    700: '#657816',
    800: '#4A590F',
    900: '#333D0A',
    lighter: '#EFFFBD',
    light: '#DDF58A',
    main: '#B8D92B',
    dark: '#657816',
    darker: '#333D0A',
  },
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
};

module.exports = { colors };
