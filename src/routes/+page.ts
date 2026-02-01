import { base } from '$app/paths';

export const load = async ({ fetch }) => {
    // Fetching here allows the builder to see the data
    const res = await fetch(`${base}/issues/index.json`);
    const issues = await res.json();
    
    return { issues };
};