/** Five playful titles. The first covers everything up to about what chance would give. */
export const titleIndex = (found: number, of: number) => { const k = of ? found / of : 0; return k <= 0.2 ? 0 : k <= 0.4 ? 1 : k <= 0.6 ? 2 : k <= 0.8 ? 3 : 4; };
