const Colors = {
  primary: '#B5651D',
  primaryLight: '#D4913D',
  primaryDark: '#8B4513',
  accent: '#8B2252',
  accentLight: '#C2536A',
  gold: '#C9A84C',
  goldLight: '#E8D5A0',
  cream: '#FFF8F0',
  warmWhite: '#FFFDF9',
  warmGray: '#F5EDE4',
  cardBg: '#FFFFFF',
  textPrimary: '#2C1810',
  textSecondary: '#6B5344',
  textMuted: '#A08B7E',
  border: '#E8DDD4',
  borderLight: '#F0E8E0',
  success: '#4A8B5C',
  error: '#C75050',
  tabActive: '#B5651D',
  tabInactive: '#A08B7E',
  overlay: 'rgba(44, 24, 16, 0.5)',
};

export default {
  light: {
    text: Colors.textPrimary,
    background: Colors.cream,
    tint: Colors.primary,
    tabIconDefault: Colors.tabInactive,
    tabIconSelected: Colors.tabActive,
  },
  ...Colors,
};
