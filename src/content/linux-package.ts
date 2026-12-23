/// A release also carries each package as `<app>-update-…`, the one the app updates itself with.
export const linuxPackage = (arch: string, kind: string) => new RegExp(`^[a-z]+-\\d.*-linux-${arch}\\.${kind}$`);
