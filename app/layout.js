import './globals.css';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
const fonts=`@font-face{font-family:Cormorant;src:url('${base}/fonts/cormorant-regular.ttf') format('truetype');font-weight:400;font-display:swap}@font-face{font-family:Cormorant;src:url('${base}/fonts/cormorant-italic.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}@font-face{font-family:Cormorant;src:url('${base}/fonts/cormorant-medium.ttf') format('truetype');font-weight:500;font-display:swap}`;
export const metadata = {
  title: 'how hackable are you? | divs',
  description: 'A visual concept for a closer look at what your connection gives away.'
};
export default function RootLayout({ children }) {
  return <html lang="en" suppressHydrationWarning><head><style dangerouslySetInnerHTML={{__html: fonts}} /><script dangerouslySetInnerHTML={{__html: `try{document.documentElement.dataset.theme=sessionStorage.getItem('hackable-theme')==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`}} /></head><body>{children}</body></html>;
}
