# Laravel + React Setup (without Vite)

This project uses Laravel with React, compiled using Laravel Mix (Webpack) instead of Vite.

## Setup Complete ✓

Your Laravel + React project has been set up successfully with the following:

- Laravel Framework (latest version)
- React 18.2.0
- Laravel Mix 6 (Webpack-based asset compilation)
- Sample React component

## Structure

```
resources/
├── js/
│   ├── app.js                          # Main JavaScript entry point
│   ├── bootstrap.js                    # Bootstrap file (Axios setup)
│   └── components/
│       └── Example.jsx                 # Sample React component
├── sass/
│   └── app.scss                        # Main stylesheet
└── views/
    └── welcome.blade.php               # Main view file
```

## Available Commands

### Development
```bash
npm run dev          # Compile assets for development
npm run watch        # Watch files and recompile on changes
npm run hot          # Hot module replacement
```

### Production
```bash
npm run prod         # Compile and minify assets for production
```

### Laravel
```bash
php artisan serve    # Start Laravel development server
```

## Quick Start

1. **Compile assets:**
   ```bash
   npm run dev
   ```

2. **Start Laravel server:**
   ```bash
   php artisan serve
   ```

3. **Visit your application:**
   Open http://localhost:8000 in your browser

You should see a React counter component rendered on the page!

## Creating New React Components

1. Create a new component file in `resources/js/components/`
2. Import and use it in `resources/js/app.js`
3. Run `npm run dev` to compile

Example:
```jsx
// resources/js/components/MyComponent.jsx
import React from 'react';

function MyComponent() {
    return <div>Hello from React!</div>;
}

export default MyComponent;
```

```js
// resources/js/app.js
import MyComponent from './components/MyComponent';
// ... use MyComponent where needed
```

## Configuration

The webpack configuration is in `webpack.mix.js`. You can modify it to:
- Add more entry points
- Configure additional loaders
- Add plugins
- Customize output paths

## Notes

- This setup uses Laravel Mix instead of Vite for asset compilation
- A post-install script (`fix-yargs.js`) automatically fixes a compatibility issue with yargs
- The compiled assets are output to `public/js/app.js` and `public/css/app.css`
- Assets are referenced in blade templates using `{{ mix('js/app.js') }}`

## Troubleshooting

If you encounter issues after running `npm install`, manually run:
```bash
node fix-yargs.js
```

This fixes a compatibility issue between Laravel Mix and newer versions of yargs.
