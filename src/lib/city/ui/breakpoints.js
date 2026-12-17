// The phone layout: at and below this width the rail becomes a bottom sheet of cards, the tilt is
// fixed and rooms are one composed shot. The components' media queries use the same number.
export const MOBILE = 760;
export const isMobile = () => innerWidth <= MOBILE;
