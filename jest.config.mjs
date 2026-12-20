import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const customJestConfig = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.mjs"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: ["<rootDir>/tests/**/*.test.js"],
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/", "<rootDir>/tests/e2e/"],
  collectCoverageFrom: [
    "src/lib/**/*.js",
    "src/components/common/PasswordInput.js",
    "src/components/common/SafeImage.js",
    "src/components/common/Header.js",
    "src/components/common/Footer.js",
    "src/components/home/QuickAccess.js",
    "src/components/home/CallToAction.js",
    "src/app/admin/login/page.js",
    "src/app/contact/page.js",
    "src/app/api/auth/login/route.js",
    "src/app/api/auth/me/route.js",
    "src/app/api/admin/events/**/*.js",
    "src/app/api/public/events/route.js",
    "src/app/api/public/contact/route.js",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html", "json-summary"],
};

export default createJestConfig(customJestConfig);
