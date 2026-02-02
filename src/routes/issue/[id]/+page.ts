import { error } from '@sveltejs/kit';
import { base } from '$app/paths';
import { marked } from 'marked';

// Force these pages to be static (prerendered)
export const prerender = true;

export const load = async ({ params, fetch }) => {
    try {
        // 1. Fetch the Index
        const idxRes = await fetch(`${base}/issues/index.json`);
        const issues = await idxRes.json();
        const issueData = issues.find((i: any) => i.id === params.id);

        if (!issueData) throw error(404, 'Issue ID not found');

        // 2. Fetch the Markdown File
        // Ensure path starts with / for consistency
        const cleanPath = issueData.file.startsWith('/') ? issueData.file : `/${issueData.file}`;
        const fileRes = await fetch(`${base}${cleanPath}`);
        
        if (!fileRes.ok) throw error(404, `File not found: ${cleanPath}`);

        // 3. Parse & Process (Server/Build Side)
        const text = await fileRes.text();

	marked.use({
	  pedantic: false,
	  gfm: true,
	  breaks: false
	});

        const html = await marked.parse(text);
        
        // Split content into chunks for the virtual scroller
        const content = html.split(/(?=<h[1-2])/g);
        
        // Generate ToC Data
        const tocItems = content.map((chunk, index) => {
            const match = chunk.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
            return match ? { text: match[2].replace(/<[^>]+>/g, ''), id: index } : null;
        }).filter(Boolean);

        // Return ready-to-use data to the component
        return { content, tocItems };

    } catch (e) {
        console.error(e);
        throw error(404, 'Could not load issue');
    }
};
