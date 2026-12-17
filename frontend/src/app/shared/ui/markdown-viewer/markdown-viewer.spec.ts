import { TestBed } from '@angular/core/testing';
import { MarkdownViewer } from './markdown-viewer';

async function render(source: string): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(MarkdownViewer);
  fixture.componentRef.setInput('source', source);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('MarkdownViewer', () => {
  it('renders markdown headings and paragraphs', async () => {
    const el = await render('# Title\n\nSome **bold** text');
    expect(el.querySelector('h1')?.textContent).toBe('Title');
    expect(el.querySelector('strong')?.textContent).toBe('bold');
  });

  it('removes script tags', async () => {
    const el = await render('Hello <script>window.hacked = true</script> world');
    expect(el.querySelector('script')).toBeNull();
    expect(el.textContent).not.toContain('hacked');
  });

  it('removes inline event handlers such as onerror', async () => {
    const el = await render('<img src="x" onerror="window.hacked = true">');
    expect(el.innerHTML).not.toContain('onerror');
  });

  it('drops javascript: link targets', async () => {
    const el = await render('[click me](javascript:alert(1))');
    expect(el.innerHTML).not.toContain('javascript:');
  });

  it('highlights fenced code blocks that name a known language', async () => {
    const el = await render('```java\nclass A {}\n```');
    expect(el.querySelector('pre code .hljs-keyword')).not.toBeNull();
  });

  it('still renders code blocks with an unknown language as plain text', async () => {
    const el = await render('```nope\nplain text\n```');
    expect(el.querySelector('pre code')?.textContent).toContain('plain text');
  });
});
