// Next embeds this public path at build time. Keep API and public assets under the same origin.
export const appBasePath=process.env.NEXT_PUBLIC_BASE_PATH || '';
export const appPath=(path: `/${string}`): string=>`${appBasePath}${path}`;
