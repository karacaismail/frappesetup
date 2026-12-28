import products from './products.json';

export const phases: Record<string, string> = {
  poc: 'PoC',
  mvp: 'MVP',
  'post-mvp': 'Post-MVP',
  scale: 'Scale',
  enterprise: 'Enterprise',
};

export const names: Record<string, string> = {
  poc: 'İlk deneme',
  mvp: 'İlk kullanılabilir sürüm',
  'post-mvp': 'İlk sürümden sonra',
  scale: 'Artan kullanım',
  enterprise: 'Kurumsal kullanım',
};

export const base = import.meta.env.BASE_URL.replace(/\/$/, '') + '/';
export { products };
