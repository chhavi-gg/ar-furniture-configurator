// Everything a shop would edit lives here. Widths are in metres.
export const FRAMES = {
  oak:    { name: 'Oak',         color: '#c79a63', grain: '#a87a45', roughness: 0.55, metalness: 0 },
  walnut: { name: 'Walnut',      color: '#6b4529', grain: '#4a2d19', roughness: 0.5,  metalness: 0 },
  black:  { name: 'Black steel', color: '#1d1d1f', roughness: 0.42, metalness: 0.85 },
  brass:  { name: 'Brass',       color: '#c9a04e', roughness: 0.25, metalness: 1 }
};

export const FABRICS = {
  sand: { name: 'Sand', color: '#d9c7a8' },
  rust: { name: 'Rust', color: '#b4532f' },
  moss: { name: 'Moss', color: '#66734a' },
  ink:  { name: 'Ink',  color: '#2c3e55' }
};

export const PRODUCTS = {
  chair: { name: 'Lounge chair', min: 0.68, max: 0.92, fabric: true },
  sofa:  { name: 'Sofa',         min: 1.5,  max: 2.4,  fabric: true },
  table: { name: 'Coffee table', min: 0.6,  max: 1.2,  fabric: false },
  lamp:  { name: 'Floor lamp',   min: 0.34, max: 0.56, fabric: true }
};

export const DEFAULTS = { product: 'chair', frame: 'oak', fabric: 'rust', width: 0.4 };
