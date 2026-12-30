/** Dataset paths are relative. BASE_URL keeps them right at a domain root and in a subdirectory. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
