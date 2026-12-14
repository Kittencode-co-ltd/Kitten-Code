// The public site's fonts, served by Next from our own domain (no Google Fonts request, no layout jump).
// main.css reads them through --default-font / --heading-font / --nav-font.
import { Inter, Prompt, Raleway, Roboto } from 'next/font/google';

const roboto = Roboto({ weight: ['300', '400', '700'], subsets: ['latin'], variable: '--font-roboto', display: 'swap' });
const raleway = Raleway({ weight: ['400', '600', '700'], subsets: ['latin'], variable: '--font-raleway', display: 'swap' });
const inter = Inter({ weight: ['400', '600', '700'], subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const prompt = Prompt({ weight: ['400', '500', '700'], subsets: ['thai', 'latin'], variable: '--font-prompt', display: 'swap' });

/** put on <html> so the variables reach every element */
export const fontVars = [roboto.variable, raleway.variable, inter.variable, prompt.variable].join(' ');
