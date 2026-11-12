export function splitScripts(body: string): { html: string; scripts: string[] } {
  const scripts: string[] = [];
  const html = body.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, code) => {
    if (/\bsrc\s*=/.test(String(attrs))) return full;
    scripts.push(String(code));
    return '';
  });
  return { html, scripts };
}
