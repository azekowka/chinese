/** Apply the saved theme before first paint (no flash). */
export function ThemeScript() {
  const js = `try{var p=JSON.parse(localStorage.getItem('clc1101-trainer-v1')||'{}');if(p.settings&&p.settings.theme==='dark')document.documentElement.classList.add('dark')}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
