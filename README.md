{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",

    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],

    "jsx": "react-jsx",

    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,

    "skipLibCheck": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,

    "useDefineForClassFields": true,

    "allowImportingTsExtensions": true,

    "baseUrl": ".",
    "paths": {
      "@/*": [
        "./src/*"
      ],
      "@server/*": [
        "./server/*"
      ],
      "@config/*": [
        "./config/*"
      ],
      "@services/*": [
        "./services/*"
      ],
      "@controllers/*": [
        "./controllers/*"
      ],
      "@routes/*": [
        "./routes/*"
      ],
      "@middleware/*": [
        "./middleware/*"
      ],
      "@utils/*": [
        "./utils/*"
      ]
    },

    "types": [
      "node"
    ],

    "noEmit": true
  },
  "include": [
    "src",
    "server.ts",
    "server",
    "config",
    "controllers",
    "routes",
    "services",
    "middleware",
    "utils",
    "vite.config.ts"
  ],
  "exclude": [
    "dist",
    "node_modules"
  ]
}