// Svensk eller engelsk text för det som skripten skriver ut själva (resten översätts vid bygget).
export const isEn = () => document.documentElement.lang === 'en';
export const tr = (sv: string, en: string) => (isEn() ? en : sv);
