import './style.css'
import { createConceptMap } from './conceptMap.js'

// Initialize the concept map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  createConceptMap('concept-map-container');
});
