export const clerkAppearance = {
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: '#E10600',
    colorPrimaryForeground: '#FFFFFF',
    colorBackground: '#FFFFFF',
    colorForeground: '#0B0B0B',
    colorMutedForeground: '#6B6B6B',
    colorInput: '#FFFFFF',
    colorInputForeground: '#0B0B0B',
    colorNeutral: '#0B0B0B',
    colorDanger: '#E10600',
    fontFamily: '"Space Grotesk", sans-serif',
    fontFamilyButtons: '"Space Grotesk", sans-serif',
    borderRadius: '0.75rem',
  },
  elements: {
    card: 'rounded-2xl border border-ink/15 shadow-none',
    headerTitle: 'font-bold',
    formButtonPrimary:
      'rounded-full border-2 border-ink bg-red text-white font-bold shadow-pop normal-case hover:bg-red',
    formFieldInput: 'rounded-xl border-ink/30 focus:border-ink',
    socialButtonsBlockButton: 'rounded-full border-2 border-ink hover:bg-blush',
    footerActionLink: 'text-red font-bold hover:text-red',
  },
};