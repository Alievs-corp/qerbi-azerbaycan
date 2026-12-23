/** Addresses that make the panel show "Yadda saxlandı" or "Silindi" (components/admin/Notice.tsx). */
export const savedAt = (path: string) => `${path}?saxlandi=${Date.now()}`;
export const deletedFrom = (path: string) => `${path}?silindi=${Date.now()}`;
