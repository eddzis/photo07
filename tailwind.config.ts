import type { Config } from 'tailwindcss'
const config: Config = { darkMode:['class'], content:['./pages/**/*.{ts,tsx}','./components/**/*.{ts,tsx}','./app/**/*.{ts,tsx}'], theme:{ extend:{ borderRadius:{ lg:'0.5rem', xl:'0.75rem', '2xl':'1rem' } } }, plugins:[] }
export default config
