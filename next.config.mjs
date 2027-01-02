const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
export default {
  async rewrites() {
    return project ? [{ source: "/__/auth/:path*", destination: `https://${project}.firebaseapp.com/__/auth/:path*` }] : [];
  },
};
