// GitHub Pages serves project sites from /repository-name. The build sets this prefix; elsewhere it is empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const asset = (path: string) => `${basePath}${path}`;
