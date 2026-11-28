// Sound service disabled
export const soundService = {
  isEnabled: () => false,
  subscribe: () => () => {},
  toggleSound: () => false,
  playClickSound: () => {},
  playCompassClickSound: () => {},
};
