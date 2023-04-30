import React from 'react';
import { createRoot } from 'react-dom/client';
import HelloWorld from './Components/HelloWorld.tsx';

// Render your React component instead
const root = createRoot(document.getElementById('app') as HTMLElement);
root.render(<HelloWorld/>);