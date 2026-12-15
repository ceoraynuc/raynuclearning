import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Raynuc Learning mobile app. It opens with the live scribble logo (www/index.html),
 * then shows the live site, so every update to the website reaches the app at once.
 */
const config: CapacitorConfig = {
  appId: "com.raynuc.learning",
  appName: "Raynuc Learning",
  webDir: "www",
  backgroundColor: "#f3f4ef",
  // Lets the site know it is running inside the app (it then opens on Today, app-style).
  appendUserAgent: "RaynucApp",
  server: {
    androidScheme: "https",
    allowNavigation: ["raynuclearning.vercel.app"],
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      backgroundColor: "#2d6b5b",
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: "#f3f4ef",
      style: "LIGHT",
    },
  },
  ios: {
    contentInset: "always",
  },
};

export default config;
