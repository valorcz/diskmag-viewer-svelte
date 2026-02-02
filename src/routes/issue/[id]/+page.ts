import { error } from '@sveltejs/kit';
import { base } from '$app/paths';
import { marked } from 'marked';

export const prerender = true;

export const load = async ({ params, fetch }) => {
    try {
        const idxRes = await fetch(`${base}/issues/index.json`);
        const issues = await idxRes.json();
        const issueData = issues.find((i: any) => i.id === params.id);

        if (!issueData) throw error(404, 'Issue ID not found');

        const cleanPath = issueData.file.startsWith('/') ? issueData.file : `/${issueData.file}`;
        const fileRes = await fetch(`${base}${cleanPath}`);
        
        if (!fileRes.ok) throw error(404, `File not found: ${cleanPath}`);

        const text = await fileRes.text();
        const html = await marked.parse(text);
        
        // 1. Split content
        const content = html.split(/(?=<h[1-2])/g);

        // 2. INJECT FOOTER CHUNK
        // We use a custom tag that TextViewer can detect
        content.push('<div class="end-marker">END OF LINE</div>');
        
        const tocItems = content.map((chunk, index) => {
            const match = chunk.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
            return match ? { text: match[2].replace(/<[^>]+>/g, ''), id: index } : null;
        }).filter(Boolean);

        return { 
            content, 
            tocItems,
            title: tocItems[0]?.text || "Issue " + params.id // Extract title for Sticky Header
        };

    } catch (e) {
        console.error(e);
        throw error(404, 'Could not load issue');
    }
};