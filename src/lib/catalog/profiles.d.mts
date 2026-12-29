export interface DocumentedProfile {title:string;family:string;notes:string[];source:string;url:string}
export function documentedProfile(p:{code?:unknown;name?:unknown;brand?:unknown}):DocumentedProfile|null;
